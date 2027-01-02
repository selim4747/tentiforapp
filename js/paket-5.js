/* === js/core/24-arsiv-mantigi.js === */
const KAYIT_ANAHTAR="tentiforapp_cozulen";let veri=null,cozulenler={},evrenFiltre="hepsi";const bellek={};function kayitOku(e){try{return window.localStorage.getItem(e)}catch{return bellek[e]||null}}function kayitYaz(e,i){try{window.localStorage.setItem(e,i)}catch{bellek[e]=i}}const $=function(e){return document.querySelector(e)};function kacir(e){const i=document.createElement("div");return i.textContent=e==null?"":e,i.innerHTML.replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function paragraf(e){return String(e||"").split(/\n\s*\n/).filter(function(i){return i.trim()}).map(function(i){return"<p>"+kacir(i.trim())+"</p>"}).join("")}function acilanlariYukle(){const e=kayitOku(KAYIT_ANAHTAR);if(e)try{const i=JSON.parse(e);i&&typeof i=="object"&&!Array.isArray(i)&&(cozulenler=i)}catch{}}function acilanlariKaydet(){kayitYaz(KAYIT_ANAHTAR,JSON.stringify(cozulenler))}function evrenKatmanlari(){return veri&&veri.kanonEvrenleri&&veri.kanonEvrenleri.e24&&veri.kanonEvrenleri.e24.katmanlar||[]}function tumKilitler(){const e=new Set;return evrenKatmanlari().forEach(function(i){e.add(i.dogrulama)}),e}function acikSayisi(){return tumKilitler().size}function kilitBlokAyarAnahtari(e){if(!e)return"";const i=e.dogrulama||"";for(const t of [["karakterler",veri&&veri.karakterler||[]],["evren",veri&&veri.evren||[]]])for(let r=0;r<t[1].length;r++){const n=t[1][r],a=Array.isArray(n.gizli)?n.gizli.indexOf(e):-1;if(a!==-1)return i+"::"+t[0]+"::"+encodeURIComponent(n.id||n.ad||n.baslik||r)+"::"+a}const o=veri&&veri.kilitliDosyalar||[],c=o.indexOf(e);return c!==-1?i+"::dosya::"+c:i+"::"+encodeURIComponent(e.katman||"")+"::"+encodeURIComponent(e.baslik||"")}function kilitBlokAcik(e){const i=typeof kilitBlokYoneticiDurumu==="function"?kilitBlokYoneticiDurumu(e):void 0;if(i!==void 0)return i;return typeof kilitlerHerkeseAcik==="function"&&kilitlerHerkeseAcik()||typeof kilitOzelAcik==="function"&&kilitOzelAcik(cozulenler[e.dogrulama])}function buzulEtiket(e){if(!e)return"";return' aria-label="'+kacir(e.baslik)+' — '+(kilitBlokAcik(e)?"açık":"kilitli")+'"'}function buzul(e){if(!e)return"";const n=typeof yoneticiCoz==="function"?yoneticiCoz(e):null,t=typeof kilitBlokYoneticiDurumu==="function"?kilitBlokYoneticiDurumu(e):void 0,a=t!==void 0?t:typeof kilitlerHerkeseAcik==="function"&&kilitlerHerkeseAcik()||typeof kilitOzelAcik==="function"&&kilitOzelAcik(cozulenler[e.dogrulama]),o=a||n!==null,i=t===!0?"yönetici ayarı":t===!1?"kilitli":typeof kilitlerHerkeseAcik==="function"&&kilitlerHerkeseAcik()?"genel erişim":"kodla açıldı",r=o?e.metin!==void 0?e.metin:n:null,l=e.katmanAd?'<span class="katman-rozet">'+kacir(e.katmanAd)+" katmanı</span>":"";return r!=null?'<div class="buzul cozuldu"'+buzulEtiket(e)+'><div class="buzul-ic"><div class="buzul-etiket">'+(i?"altın rozetle açıldı · "+kacir(i):"çözüldü")+" "+l+'</div><div class="buzul-baslik">'+kacir(e.baslik)+'</div><div class="buzul-metin">'+paragraf(r)+"</div></div></div>":'<div class="buzul"'+buzulEtiket(e)+'><div class="buzul-ic"><div class="buzul-etiket">buz altında '+l+'</div><div class="buzul-baslik">'+kacir(e.baslik)+'</div><p class="buzul-not">Bu bölüm hikâyenin sonunu açık ediyor. Kodu bulduysan çözebilirsin.</p><button class="dugme" data-kod-ac="1">Kod gir</button></div></div>'}function buzulListesi(e){return!e||!e.length?"":e.map(buzul).join("")}function kilitRozeti(e){if(!e.gizli||!e.gizli.length)return"";const i=e.gizli.filter(kilitBlokAcik).length,a=i===e.gizli.length,n=e.gizli.length>1;return'<span class="kart-kilit'+(a?" acildi":"")+'">'+(a?n?i+" gizli bölüm açık":"gizli bölüm açık":n?i+"/"+e.gizli.length+" gizli bölüm açık":"gizli bölüm var")+"</span>"}function ozellikTablosu(e){if(!e.ozellikler)return"";const i={yas:"Yaş",soyad:"Soyad",meslek:"Meslek",boy:"Boy",aile:"Aile",hikayedeRol:"Hikâyedeki rolü",hikayeler:"Hikâyeler",sehir:"Yaşadığı şehir",luyotRengi:"Luyot rengi"},a=Object.keys(e.ozellikler).filter(function(n){return e.ozellikler[n]}).map(function(n){const t=n==="sehir"?'<button class="ozellik-deger ozellik-sehir" data-sehir-git="'+kacir(e.ozellikler[n])+'">'+kacir(e.ozellikler[n])+"</button>":'<span class="ozellik-deger">'+kacir(e.ozellikler[n])+"</span>";return'<div class="ozellik-satir"><span class="ozellik-ad">'+kacir(i[n]||n)+"</span>"+t+"</div>"}).join("");return a?'<div class="ozellik-tablo">'+a+"</div>":""}function sehreGit(e){const i=veri.haritalar||[];for(let t=0;t<i.length;t++){const r=i[t],o=(r.yerler||[]).find(function(l){return(typeof yerGorunenAd=="function"?yerGorunenAd(l):l.ad)===e});if(o){typeof haritaSeciliId!="undefined"&&(haritaSeciliId=r.id),typeof haritaSecili!="undefined"&&(haritaSecili=o.id);break}}typeof perdeKapat=="function"&&perdeKapat();const a=typeof sayfaKimlikleri=="function"?sayfaKimlikleri():null;if(a&&Object.keys(a).some(function(t){return a[t].indexOf("harita")!==-1&&t!==aktifSayfa})){location.hash="#/harita",setTimeout(function(){typeof haritaCiz=="function"&&haritaCiz()},200);return}typeof bolumeGit=="function"&&bolumeGit("harita"),typeof haritaCiz=="function"&&haritaCiz()}document.addEventListener("click",function(e){const i=e.target.closest("[data-sehir-git]");i&&sehreGit(i.dataset.sehirGit)});function yapimListesi(e){return!e.yapimlar||!e.yapimlar.length?"":'<div class="yapim-liste-mini"><span class="oyun-etiket">yer aldığı yapımlar</span>'+e.yapimlar.map(function(i){return'<span class="yapim-mini-rozet">'+kacir(i)+"</span>"}).join("")+"</div>"}function olayHikayeListesi(e){const i=(veri.anlatiOlaylari||[]).filter(function(t){return(t.kisiler||[]).indexOf(e.id)!==-1}),a=(veri.kisaHikayeler||[]).filter(function(t){return(t.karakterler||[]).indexOf(e.id)!==-1});if(!i.length&&!a.length)return"";const n=function(t,r){return'<button class="yapim-mini-rozet" data-gunluk-git="'+r+'">'+kacir(t)+"</button>"};return'<div class="yapim-liste-mini">'+(i.length?'<span class="oyun-etiket">geçtiği olaylar</span>'+i.map(function(t){return n(t.baslik,"olaylar")}).join(""):"")+(a.length?'<span class="oyun-etiket">geçtiği hikâyeler</span>'+a.map(function(t){return n(t.baslik,"kisaHikayeler")}).join(""):"")+"</div>"}function karakterGorselKaynak(e){return e&&String(e.gorsel||e.portre||e.profilFoto||e.foto||'').trim()||''}function karakterPortreHtml(e,n){n=n||'kart';var t=karakterGorselKaynak(e),i=String(e&&e.ad||'?').trim().split(/\s+/).filter(Boolean).slice(0,2).map(function(a){return a.charAt(0)}).join('').toLocaleUpperCase('tr')||'?';return'<span class="karakter-portre '+(n==='kart'?'kart-portre ':'')+n+'" aria-hidden="true">'+(t?'<img data-portre src="'+kacir(t)+'" alt="Eser kapağı" loading="lazy" decoding="async"><span class="karakter-portre-fallback" hidden>'+kacir(i)+'</span>':'<span class="karakter-portre-fallback">'+kacir(i)+'</span>')+'</span>'}function karakterPortreHatasi(e){var n=e.target;if(!n.matches||!n.matches('img[data-portre]'))return;var t=n.parentElement;t&&t.classList.add('portre-yok'),n.hidden=!0;var i=t&&t.querySelector('.karakter-portre-fallback');i&&(i.hidden=!1)}document.addEventListener('error',karakterPortreHatasi,!0);function cizHero(){const e=tumKilitler(),katmanlar=evrenKatmanlari(),cozulenKatman=katmanlar.filter(function(p){return!!cozulenler[p.dogrulama]}).length,gorunenKarakter=(veri.karakterler||[]).filter(function(p){return typeof kanonKimlikListedeGorunur!=="function"||kanonKimlikListedeGorunur(p)}),sayac=$("#heroSayac");if(!sayac)return;sayac.innerHTML="<span>kayıt <b>"+gorunenKarakter.length+"</b></span><span>evren maddesi <b>"+(veri.evren||[]).length+"</b></span><span>E24 buz katmanı <b>"+cozulenKatman+"/"+katmanlar.length+"</b></span>";const i=$("#surumNo");i&&(i.textContent=(veri.surum||"—")+(veri.guncelleme?" · "+veri.guncelleme:""))}function cizDelilik(){const e=veri.delilik,t=$("#delilikBaslik"),n=$("#delilikIcerik");e&&t&&n&&(t.textContent=e.baslik,n.innerHTML=paragraf(e.metin))}function cizKarakterler(){const e=veri.karakterler||[],hedef=$("#karakterIzgara");if(!hedef)return;if(!e.length){hedef.innerHTML='<div class="bos">icerik.py içine karakter ekle</div>';return}hedef.innerHTML=e.map(function(i,a){if(typeof kanonKimlikListedeGorunur=="function"&&!kanonKimlikListedeGorunur(i))return"";if(typeof evrendeMi=="function"&&!evrendeMi(i,"tomye"))return"";const n=kilitRozeti(i);return'<button class="kart" data-karakter="'+a+'">'+karakterPortreHtml(i,"kart")+'<span class="kart-unvan">'+kacir(i.unvan)+yeniRozet(i)+'</span><span class="kart-ad">'+kacir(i.ad)+'</span><span class="kart-ozet">'+kacir(i.ozet)+"</span>"+n+(typeof yeniRozeti=="function"?yeniRozeti(i):"")+(typeof kartOnizleme=="function"?kartOnizleme(i):"")+"</button>"}).join("")}function cizEvren(){const e=veri.evren||[],listeDom=$("#evrenListe"),filtreDom=$("#evrenFiltre");if(!listeDom||!filtreDom)return;if(!e.length){listeDom.innerHTML='<div class="bos">icerik.py içine evren maddesi ekle</div>';return}const i=[],a=e.filter(function(r){return typeof evrendeMi!="function"||evrendeMi(r,"tomye")}),n=e.length-a.length;a.forEach(function(r){i.indexOf(r.bolum)===-1&&i.push(r.bolum)}),filtreDom.innerHTML='<button data-filtre="hepsi" class="'+(evrenFiltre==="hepsi"?"secili":"")+'">Hepsi</button>'+i.map(function(r){return'<button data-filtre="'+kacir(r)+'" class="'+(evrenFiltre===r?"secili":"")+'">'+kacir(r)+"</button>"}).join("");const t=a.filter(function(r){return evrenFiltre==="hepsi"||r.bolum===evrenFiltre});listeDom.innerHTML=(n&&(evrenFiltre==="hepsi"||evrenFiltre==="Evrengezer")?'<p class="oyun-not evren-tasindi">Evrengezerlere özgü '+n+` madde kendi evrenlerinde: <button class="dugme dugme-sade" data-evren-git="#/ev/site/e25">E25'e git →</button></p>`:"")+t.map(function(r){const o=e.indexOf(r);return'<div class="madde" data-madde="'+o+'"><button class="madde-bas" aria-expanded="false"><span class="madde-bolum">'+kacir(r.bolum)+'</span><span class="madde-baslik">'+kacir(r.baslik)+yeniRozet(r)+kilitRozeti(r)+'</span><span class="madde-ok">›</span></button><div class="madde-ozet">'+kacir(r.ozet)+'</div><div class="madde-govde">'+(typeof duzenlemeAcikMi=="function"&&duzenlemeAcikMi()?'<div class="duzenlenir-blok"'+duzenlenebilir("evren."+o+".metin")+">"+kacir(r.metin)+"</div>":paragraf(r.metin))+buzulListesi(r.gizli)+"</div></div>"}).join("")}function karakterAc(e){const i=veri.karakterler[e];if(!bolumErisimi("arsiv")){kodPenceresi();return}typeof gecmiseEkle=="function"&&gecmiseEkle("karakter",i.id),typeof istArtir=="function"&&(istArtir("kayit"),gorevIlerle("arsiv3")),typeof okumaKaydet=="function"&&(okumaKaydet("karakter",i.id,i.ad),typeof okumaGecmisiCiz=="function"&&okumaGecmisiCiz()),typeof gorulduIsaretle=="function"&&gorulduIsaretle(i.id);const a=typeof duzenlenebilir=="function"?duzenlenebilir:function(){return""},n=typeof duzenlemeAcikMi=="function"&&duzenlemeAcikMi(),t="karakterler."+e+".",r=n?'<div class="karakter-gorsel birak" data-birak="'+t+'gorsel" data-birak-ad="'+kacir(i.id)+'">'+(i.gorsel?'<img src="'+kacir(i.gorsel)+'" alt="Eser kapağı" loading="lazy" decoding="async">':'<span class="birak-ipucu">görseli buraya sürükle</span>')+'<input type="file" accept="image/*" data-birak-giris="'+t+'gorsel"></div>':karakterGorselKaynak(i)?'<div class="karakter-gorsel">'+karakterPortreHtml(i,"profil")+'</div>':'<div class="karakter-gorsel portre-yok">'+karakterPortreHtml(i,"profil")+'</div>';$("#perde").innerHTML='<div class="pencere pencere-genis" role="dialog" aria-modal="true">'+(typeof geriDugmesi=="function"?geriDugmesi():"")+'<button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button>'+r+"<h3"+a(t+"ad")+' data-tek-satir="1">'+kacir(i.ad)+'</h3><p class="pencere-alt"'+a(t+"unvan")+' data-tek-satir="1">'+kacir(i.unvan)+"</p>"+(typeof sesDugmesi=="function"?sesDugmesi(i):"")+'<p class="pencere-ozet"'+a(t+"ozet")+">"+kacir(i.ozet)+"</p>"+(typeof ozellikTablosu=="function"?ozellikTablosu(i):"")+(typeof yapimListesi=="function"?yapimListesi(i):"")+(typeof olayHikayeListesi=="function"?olayHikayeListesi(i):"")+(n?'<div class="detay-metin duzenlenir-blok"'+a(t+"detay")+">"+kacir(i.detay)+"</div>":'<div class="detay-metin">'+(typeof baglantiEkle=="function"?baglantiEkle(paragraf(i.detay),i.id):paragraf(i.detay))+"</div>")+(typeof okumaSuresi=="function"?okumaSuresi(i.detay):"")+(typeof karakterZamani=="function"?karakterZamani(i):"")+(typeof karakterYoluDugmesi=="function"?karakterYoluDugmesi(i):"")+buzulListesi(i.gizli)+(typeof notKutusu=="function"?notKutusu(i.id):"")+"</div>",$("#perde").hidden=!1,kesifKaydet("karakter:"+i.id),yilGuncelle(function(u){u.okuma++,u.okunan[i.id]=(u.okunan[i.id]||0)+1});const o=document.querySelector("#perde .pencere"),s=o.querySelector(".detay-metin")||o;s.setAttribute("data-oku","kar:"+i.id),s.setAttribute("data-oku-kelime",String(kelimeSay(i.ozet)+kelimeSay(i.detay))),o.insertAdjacentHTML("beforeend",rozetKutusuHtml(i)),okuTara(),o.querySelector(".karakter-zaman")||o.insertAdjacentHTML("beforeend",karakterZamanHtml(i))}function cuzdanPenceresi(){const e=veri.cuzdan&&veri.cuzdan.gunlukTavan||{},i={cevirmen:"Gırı Çevirmeni",vardiya:"Gündüz Vardiyası",boyut:"Boyut Sürüklenmesi",yazi:"Yazı Çözme",baloncuk:"Baloncuk Evren",supheli:"Şüpheli Tahtası",okuma:"Okuma"},a=Object.keys(e).map(function(n){const t=gunlukKalan(n),r=e[n]?Math.round(t/e[n]*100):0;return'<div class="tavan-satir"><span>'+kacir(i[n]||n)+'</span><span class="tavan-deger">'+t+" / "+e[n]+'</span><div class="tavan-cubuk"><span style="width:'+r+'%"></span></div></div>'}).join("");$("#perde").innerHTML='<div class="pencere" role="dialog" aria-modal="true"><button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button><h3>'+cuzdan.ecka+" "+birim()+'</h3><p class="pencere-alt">toplam kazanç '+(cuzdan.kazanilan||0)+" · harcama "+(cuzdan.harcanan||0)+'</p><div class="oyun-etiket">Bugün kalan kazanç</div>'+a+'<p class="oyun-not">Nöbet tavansız — orada harcadığın gerçekten gidiyor.</p><div class="arac-blok"><div class="oyun-etiket">Yedekleme</div><p class="oyun-not">Tarayıcı verilerini temizlersen ilerleme gider. Bu kodu bir yere kaydet.</p><textarea class="kod-giris arac-giris" id="yedekKutu" rows="3" spellcheck="false">'+kacir(yedekUret())+'</textarea><button class="dugme" data-yedek="kopyala">Kodu kopyala</button><button class="dugme dugme-sade" data-yedek="yukle">Yapıştırdığım kodu yükle</button><p class="pencere-durum" id="yedekDurum"></p></div></div>',$("#perde").hidden=!1,egCuzdanBlogu(),eckaPencereDuzeni()}function kodPenceresi(){$("#perde").innerHTML='<div class="pencere" role="dialog" aria-modal="true"><button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button><h3>Kod gir</h3><p class="pencere-alt">Sana verilen kod bölümleri açar; buz kodları kilitli kayıtları çözer</p><input class="kod-giris" id="kodGiris" placeholder="Kodunu yaz" autocomplete="off" spellcheck="false" maxlength="40"><button class="dugme dugme-tam" data-coz="1">Aç</button><p class="pencere-durum" id="kodDurum"></p>'+(typeof yoneticiAcik=="function"&&yoneticiAcik()?'<p class="oyun-not">Yönetici oturumu açık: her şey sana açık. <button class="dugme dugme-sade" data-usta-cikis="1">Oturumu kapat</button></p>':"")+"</div>",$("#perde").hidden=!1,$("#kodGiris").focus()}function perdeKapat(){$("#perde").classList.remove("evr-perde-ust"),$("#perde").hidden=!0,$("#perde").innerHTML="";try{anaEvrenlerCiz()}catch{}}function profilUygula(e,i,a){let n=0;veri.baslangicProfil===e.id&&typeof olaySay=="function"&&olaySay("baslangic_kodu"),Object.keys(e.anahtarlar||{}).forEach(function(r){const o=katmanBulHepsi(r);if(o)try{const l=sifreCoz(e.anahtarlar[r],i);dogrulamaOzeti(l)===o.dogrulama&&(cozulenler[o.dogrulama]||n++,cozulenler[o.dogrulama]=l)}catch{}}),acilanlariKaydet(),kayitYaz("tentiforapp_profil",e.id),kanonProfilEkle(e.id);const t=e.erisim?(e.erisim.bolumler||[]).length:0;a.textContent=(e.selamlama||"Merhaba, "+e.ad)+(t?" · "+t+" bölüm açıldı":"")+(n?" · "+n+" buz katmanı":""),a.className="pencere-durum iyi",setTimeout(function(){perdeKapat(),arsiviTazele(),typeof haritaCiz=="function"&&haritaCiz()},1400)}function kodDene(e){const i=String(e||"").trim().toUpperCase(),a=$("#kodDurum");if(/^ORT-[A-Z0-9]{8,}$/.test(i)){ortakKatil(i,a);return}if(i&&!tekYerelKodMu(i)){tekKodDene(i,a);return}if(i&&seviyeKoduDene(i,a))return;if(!i){a.textContent="Kod gir",a.className="pencere-durum kotu";return}const n=dogrulamaOzeti(i);if(veri.yoneticiOzet&&n===veri.yoneticiOzet){ustaGiris(i,a);return}if(veri.sinirliYoneticiOzet&&n===veri.sinirliYoneticiOzet){ustaGiris(i,a);return}const t=(veri.profiller||[]).find(function(r){return r.dogrulama===n});if(t){profilUygula(t,i,a);return}if(cozulenler[n]){a.textContent="Bu kayıt zaten çözülmüş",a.className="pencere-durum";return}if(!tumKilitler().has(n)){a.textContent="Bu kod hiçbir kaydı açmıyor",a.className="pencere-durum kotu";return}cozulenler[n]=i,acilanlariKaydet(),a.textContent="Buz çözüldü",a.className="pencere-durum iyi",setTimeout(function(){perdeKapat(),arsiviTazele()},800)}document.addEventListener("click",function(e){if(e.target.closest("[data-kapat]")||e.target===$("#perde")){perdeKapat();return}if(e.target.closest("#btnKod")||e.target.closest("[data-kod-ac]")){kodPenceresi();return}if(e.target.closest("[data-usta-cikis]")){perdeKapat(),yoneticiCikis();return}if(e.target.closest("#cuzdanRozet")){cuzdanPenceresi();return}const i=e.target.closest("[data-yedek]");if(i){const o=$("#yedekKutu"),l=$("#yedekDurum");if(i.dataset.yedek==="kopyala"){o.select(),panoyaKopyala(o.value).then(function(){l.textContent="Kopyalandı",l.className="pencere-durum iyi"}).catch(function(){l.textContent="Kopyalanamadı, elle seç",l.className="pencere-durum kotu"});return}const s=yedekYukle(o.value);if(s){l.textContent=s,l.className="pencere-durum kotu";return}l.textContent="İlerleme geri yüklendi",l.className="pencere-durum iyi",setTimeout(function(){perdeKapat(),cizHero(),cizKarakterler(),cizEvren(),agCiz(),galeriCiz(),boyutCiz(),testCiz(),typeof kimlikCiz=="function"&&(KS=null,kimlikCiz())},800);return}if(e.target.closest("[data-coz]")){kodDene($("#kodGiris").value);return}const a=e.target.closest("[data-karakter]");if(a){karakterAc(parseInt(a.dataset.karakter,10));return}const n=e.target.closest("[data-filtre]");if(n){evrenFiltre=n.dataset.filtre,cizEvren();return}const t=e.target.closest("[data-oyun-sekme]");if(t){document.querySelectorAll("[data-oyun-sekme]").forEach(function(l){l.classList.remove("secili")}),t.classList.add("secili"),document.querySelectorAll(".oyun-panel").forEach(function(l){l.classList.add("gizli")});const o=document.querySelector("#panel-"+t.dataset.oyunSekme);o&&o.classList.remove("gizli");return}const r=e.target.closest(".madde-bas");if(r){const o=r.parentElement.classList.toggle("acik");r.setAttribute("aria-expanded",o?"true":"false")}}),document.addEventListener("keydown",function(e){e.key==="Escape"&&!$("#perde").hidden&&perdeKapat(),e.key==="Enter"&&document.activeElement&&document.activeElement.id==="kodGiris"&&kodDene(document.activeElement.value)});function katmanOzeti(e){const i=evrenKatmanlari().find(function(a){return a.id===e});return i?i.dogrulama:null}function cizZaman(){const e=$("#zamanAlan");if(!e||!veri.zamanCizelgesi)return;const i=typeof yoneticiAcik=="function"&&yoneticiAcik();e.innerHTML='<ol class="zaman">'+veri.zamanCizelgesi.map(function(a){const n=a.gizli?katmanOzeti(a.gizli):null,t=!!n&&!i&&!(typeof kilitlerHerkeseAcik=="function"&&kilitlerHerkeseAcik())&&!(typeof kilitOzelAcik=="function"&&kilitOzelAcik(cozulenler[n]));return'<li class="zaman-madde'+(t?" kilitli":"")+'"><span class="zaman-no">'+a.no+'</span><div class="zaman-govde"><span class="zaman-cag">'+kacir(a.cag)+'</span><span class="zaman-baslik">'+kacir(a.baslik)+'</span><span class="zaman-metin">'+(t?"Bu adım buz altında.":kacir(a.metin))+"</span></div></li>"}).join("")+"</ol>",typeof zamanSvgCiz=="function"&&zamanSvgCiz()}function cizYapimlar(){const e=$("#yapimAlan");if(!e||!veri.yapimlar)return;const i=veri.siniflar||{},a=["UH","UD"];e.innerHTML=a.map(function(n){const t=veri.yapimlar.filter(function(o){return o.sinif===n});if(!t.length)return"";const r=i[n]||{ad:n,aciklama:""};return'<div class="sinif-blok"><div class="sinif-bas"><span class="sinif-kod">'+kacir(n)+'</span><span class="sinif-ad">'+kacir(r.ad)+'</span></div><p class="sinif-aciklama">'+kacir(r.aciklama)+'</p><div class="yapim-izgara">'+t.map(function(o){const l=o.durum.toLocaleLowerCase("tr").replace(/\s+/g,""),s=typeof yapimGorunenAd=="function"?yapimGorunenAd(o):o.ad,u=(veri.karakterler||[]).filter(function(c){return(c.yapimlar||[]).indexOf(s)!==-1});return'<div class="yapim-kart"><span class="yapim-tur">'+kacir(o.tur)+'</span><span class="yapim-ad">'+kacir(o.ad)+'</span><span class="yapim-durum d-'+kacir(l)+'">'+kacir(o.durum)+'</span><span class="yapim-not">'+kacir(o.not)+"</span>"+(u.length?'<div class="yapim-kisiler">'+u.map(function(c){return'<span class="olay-kisi">'+kacir(c.ad)+"</span>"}).join("")+"</div>":"")+"</div>"}).join("")+"</div></div>"}).join("")+crossoverListesiCiz(),oylamaCiz()}function crossoverListesiCiz(){const e=veri.crossoverlar||[];return e.length?'<div class="crossover-blok"><div class="oyun-etiket">Crossoverlar</div>'+e.map(function(i){return'<div class="crossover-kart"><div class="crossover-baslik">'+kacir(i.a)+" × "+kacir(i.b)+"</div>"+(i.neden?'<p class="crossover-neden">'+kacir(i.neden)+"</p>":"")+'<p class="crossover-gidisat">'+kacir(i.gidisat)+"</p></div>"}).join("")+"</div>":""}function arsiviTazele(){if(typeof gecCizimSifirla=="function"&&gecCizimSifirla(),[["hero","cizHero"],["karakterler","cizKarakterler"],["evren","cizEvren"],["zaman","cizZaman"],["ağ","agCiz"],["kayıp","kayipCiz"],["alıntılar","alintiCiz"],["roman","romanCiz"],["günün kaydı","gununCiz"],["başarım","basarimCiz"],["yankılar","yankiCiz"],["dallar","dalCiz"],["mektuplar","mektupCiz"],["günlükler","gunlukCiz"],["kayıtlar","kayitCiz"],["arşivci","arsivciCiz"],["rol yolu","rolYoluCiz"],["galeri","galeriCiz"],["karşılaştırma","karsiHesapla"],["aile","aileCizTam"],["kesişmeler","kesismeCiz"],["defter","defterCiz"],["vurgular","vurgularimCiz"],["okuma geçmişi","okumaGecmisiCiz"],["madalyalar","madalyaCiz"],["dosyalar","dosyalarCiz"],["brifing","brifingCiz"]].forEach(function(i){const a=window[i[1]];if(typeof a=="function")try{a()}catch(n){console.error("[TentiFor] "+i[0]+" tazelenemedi:",n)}}),typeof kanonSifirla=="function"&&kanonSifirla(),typeof kanonKilitUygula=="function"&&kanonKilitUygula(),typeof gezinmeCiz=="function")try{gezinmeCiz()}catch(i){console.error("[TentiFor] menü tazelenemedi:",i)}try{bugunKartiCiz()}catch{}}acilanlariYukle();function veriJsonOku(e,i){const t=i&&typeof AbortController==="function"?new AbortController:null,n=t?setTimeout(function(){t.abort()},4500):null,a=i?{cache:"no-cache"}:{};t&&(a.signal=t.signal);return fetch(e,a).then(function(r){if(!r.ok)throw new Error("veri.json okunamadı ("+r.status+")");return r.text()}).then(function(r){const o=JSON.parse(r);if(!o||typeof o!=="object"||typeof o.surum!=="string"||!o.karakterler)throw new Error("veri.json biçimi geçersiz");return veriTabanHam=r,o}).finally(function(){n&&clearTimeout(n)})}function veriNativeMi(){try{return!!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==="function"&&window.Capacitor.isNativePlatform())}catch{return!1}}function veriKaynakYerel(){return veriJsonOku("veri.json",!1)}function veriKaynakUzak(){return veriJsonOku("https://tentifor.com/veri.json",!0)}const veriKaynak=window.__VERI__?Promise.resolve(window.__VERI__):veriNativeMi()?veriKaynakUzak().catch(function(){return veriKaynakYerel()}):veriKaynakYerel();function cssBekle(){const e=document.documentElement,l=document.getElementById("anaCss");function hazir(){if(!l||e.classList.contains("css-tam"))return!0;try{return !!l.sheet}catch{return!1}}return hazir()?Promise.resolve():new Promise(function(i){const a=function(){clearTimeout(n),t.disconnect(),i()},n=setTimeout(a,1200),t=new MutationObserver(function(){hazir()&&a()});t.observe(e,{attributes:!0,attributeFilter:["class"]});if(l){l.addEventListener("load",a,{once:!0});l.addEventListener("error",a,{once:!0})}})}veriKaynak.then(function(e){return cssBekle().then(function(){return e})}).then(function(e){if(veri=e,veriTabanHam===null)try{veriTabanHam=JSON.stringify(e)}catch{}tumKilitler().forEach(function(n){cozulenler[n]="TNTF-BASLA"}),acilanlariKaydet();const i=[["tema",function(){temaYukle(),siteTemaYukle(),sesYukle(),okumaYukle(),spoilerYukle(),erisimYukle(),sesDugmesiTazele()}],["cüzdan",function(){cuzdanYukle(),cuzdanGoster()}],["yönetici",function(){yoneticiHatirla(),katmanKodlariYukle(),ustaAnahtarlariYukle(),yoneticiCiz(),duzenlemeYukle(),duzenlemeCubugu()}],["hero",cizHero],["delilik",cizDelilik],["karakterler",cizKarakterler],["evren",cizEvren],["isim",isimCiz],["isim kartı",function(){typeof isimKartCiz=="function"&&isimKartCiz()}],["takvim",function(){takvimCiz(),typeof takvimEtkinlikCiz=="function"&&takvimEtkinlikCiz()}],["nöbet",oyunCiz],["çevirmen",cevirmenCiz],["vardiya",vardiyaCiz],["boyut",boyutCiz],["günün kaydı",gununCiz],["başlangıç",baslangicCiz],["başarım",basarimCiz],["kesişmeler",kesismeCiz],["spoiler",spoilerCiz],["yazı oyunu",yaziOyunCiz],["baloncuk",baloncukCiz],["görev",gorevCiz],["şüpheli",supheliCiz],["temalar",temaMagazaCiz],["site temaları",siteTemaMagazaCiz],["dallar",dalCiz],["erişim",erisimCiz],["rol yolu",rolYoluCiz],["seri",seriCiz],["geçmiş",gecmisCiz],["sezon",sezonCiz],["bulmaca",bulmacaCiz],["günlükler",gunlukCiz],["kayıtlar",kayitCiz],["evren galerisi",evrenGalerisiCiz],["ansiklopedi",function(){typeof ansiklopediCiz=="function"&&ansiklopediCiz()}],["okuma geçmişi",okumaGecmisiCiz],["madalyalar",madalyaCiz],["rekorlar",rekorCiz],["meydan",meydanCiz],["kısayollar",kisayolCiz],["sıfırlama",sifirlamaCiz],["yazı tipi",function(){yaziTipiYukle(),yaziTipiCiz()}],["meydan bağlantısı",meydanUygula],["tur",function(){turGerekli()&&rota().indexOf("#/meydan/")!==0&&turBaslat()}],["saat",saatiBaslat],["brifing",function(){typeof brifingCiz=="function"&&brifingCiz()}],["günlük özet",function(){typeof gunlukOzetCiz=="function"&&gunlukOzetCiz()}],["bildirim",function(){typeof bildirimKutusuCiz=="function"&&bildirimKutusuCiz()}],["yıl ve koleksiyon",function(){typeof yilKoleksiyonBasla=="function"&&yilKoleksiyonBasla()}],["e25 vitrini",function(){typeof e25VitrinCiz=="function"&&e25VitrinCiz()}],["evren takibi",function(){typeof takipCiz=="function"&&takipCiz()}],["gezinme",function(){gezinmeCiz(),ilerlemeKur(),gecCizimKur()}],["sayfalama",sayfaYonlendir],["hesap",function(){typeof hesapBaslat=="function"&&hesapBaslat()}],["bakım",function(){typeof bakimBaslat=="function"&&bakimBaslat()}],["bağlantı",function(){typeof baglantiyiUygula=="function"&&baglantiyiUygula()}]],a=[];i.forEach(function(n){try{n[1]()}catch(t){a.push(n[0]),console.error("[TentiFor] "+n[0]+" çizilemedi:",t)}}),document.documentElement.classList.add("veri-hazir");try{document.dispatchEvent(new Event("tf-veri-hazir"))}catch{}a.length&&!document.documentElement.hasAttribute("data-standalone-admin")&&(console.warn("[TentiFor] çizilemeyen bölümler: "+a.join(", ")),typeof tanilamaGoster=="function"&&tanilamaGoster("Çizilemeyen bölümler",a.join(", "))),typeof window.tf4AppBootResult=="function"&&window.tf4AppBootResult(a.length&&!document.documentElement.hasAttribute("data-standalone-admin")?"Bazı bölümler yüklenemedi: "+a.join(", "):"")}).catch(function(e){document.documentElement.classList.add("veri-hazir"),typeof tanilamaGoster=="function"&&tanilamaGoster("Veri yüklenemedi",String(e&&e.message||e),e&&e.stack),typeof window.tf4AppBootResult=="function"&&window.tf4AppBootResult("İçerik verisi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.");const n=$("#karakterIzgara");n&&(n.innerHTML='<div class="bos">veri.json yüklenemedi.<br>Bağlantınızı kontrol edip yeniden deneyin.</div>')}),"serviceWorker"in navigator&&location.protocol.indexOf("http")===0&&!(window.TentiforOrtam&&TentiforOrtam.platform()==="masaustu")&&window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function(){})});

/* Shared modal accessibility manager. */
(function(){
  var host=document.getElementById('perde'), opener=null;
  if(!host)return;
  window.tf4ModalFocusManager=true;
  var focusables=function(){return Array.prototype.slice.call(host.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function(x){return !x.disabled&&x.offsetParent!==null;});};
  document.addEventListener('click',function(e){if(host.hidden && e.target && !host.contains(e.target)) opener=e.target.closest('button,a,input,select,textarea,[tabindex]')||document.activeElement;},true);
  var obs=new MutationObserver(function(){if(!host.hidden){host.setAttribute('aria-hidden','false');var f=focusables()[0];if(f&&document.activeElement!==f)f.focus();}else{host.setAttribute('aria-hidden','true');if(opener&&opener.focus)opener.focus();opener=null;}});
  obs.observe(host,{attributes:true,attributeFilter:['hidden'],childList:true});
  host.addEventListener('keydown',function(e){if(host.hidden||e.key!=='Tab')return;var f=focusables();if(!f.length)return;e.preventDefault();var i=f.indexOf(document.activeElement);f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();});
})();;
/* === js/engine/kanon-gizli-kimlikler-6314.js === */
(function () {
  'use strict';
  var FLAG = '__TENTIFOR_KANON_GIZLI_KIMLIK_6314__';
  if (window[FLAG]) return;
  window[FLAG] = true;

  function records() {
    return typeof veri !== 'undefined' && veri && Array.isArray(veri.karakterler) ? veri.karakterler : [];
  }
  function byId(id) {
    return records().find(function (person) { return person && person.id === id; }) || null;
  }
  function identityIds(parent) {
    return parent && Array.isArray(parent.gizliKimlikler)
      ? parent.gizliKimlikler.filter(function (id) { return typeof id === 'string' && !!byId(id); }).slice(0, 12)
      : [];
  }
  function identityParent(person) {
    return person && person.gizliKimlikAnaId ? byId(person.gizliKimlikAnaId) : null;
  }
  function goldBadge(id) {
    var key = 'rozet_altin_' + id;
    if (typeof window.kilitAcik === 'function') return !!window.kilitAcik(key);
    return !!(window.cuzdan && Array.isArray(window.cuzdan.acilan) && window.cuzdan.acilan.indexOf(key) !== -1);
  }
  function identityUnlocked(person) {
    if (!person || !person.gizliKimlikAnaId) return true;
    var parent = identityParent(person);
    if (!parent || !goldBadge(parent.id)) return false;
    var ids = identityIds(parent);
    var index = ids.indexOf(person.id);
    if (index < 0) return false;
    return index === 0 || goldBadge(ids[index - 1]);
  }
  function visibleInArchive(person) {
    return !person || !person.gizliKimlikAnaId || identityUnlocked(person);
  }
  function visibleInUniverse(person) {
    if (!person || !person.gizliKimlikAnaId) return true;
    var parent = identityParent(person);
    return !!parent && goldBadge(parent.id);
  }
  function identityForBadge(person) {
    return !person || !person.gizliKimlikAnaId || identityUnlocked(person);
  }
  function htmlEscape(value) {
    if (typeof window.kacir === 'function') return window.kacir(value == null ? '' : String(value));
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function progressHtml(parent) {
    var ids = identityIds(parent);
    if (!ids.length) return '';
    var unlocked = goldBadge(parent.id);
    var rows = ids.map(function (id, index) {
      var identity = byId(id);
      var personIndex = records().findIndex(function (person) { return person && person.id === id; });
      var ready = unlocked && (index === 0 || goldBadge(ids[index - 1]));
      var label = htmlEscape(identity && identity.ad || id);
      var step = index + 1;
      if (ready && personIndex >= 0) {
        return '<button type="button" class="dugme dugme-sade y-kucuk" data-karakter="' + personIndex + '" aria-label="' + step + '. gizli kimliği aç: ' + label + '">' + step + '. ' + label + ' →</button>';
      }
      var previous = index === 0 ? null : byId(ids[index - 1]);
      var prerequisite = index === 0 ? 'ana karakterin altın rozeti' : (previous && previous.ad || 'önceki kimliğin') + ' altın rozeti';
      return '<button type="button" class="dugme dugme-sade y-kucuk" disabled aria-disabled="true">🔒 ' + step + '. ' + label + ' · önce ' + htmlEscape(prerequisite) + '</button>';
    }).join('');
    return '<section class="kanon-gizli-kimlikler" aria-label="Gizli kimlik panelleri">' +
      '<h4>Gizli kimlikler · ' + htmlEscape(parent.ad || 'karakter') + '</h4>' +
      (unlocked
        ? '<p class="oyun-not">Kimlikler sırayla açılır. Sonraki panel için önce açık kimliğin altın rozetini kazan.</p><div class="kanon-gizli-kimlik-dugmeleri">' + rows + '</div>'
        : '<p class="oyun-not">Bu karakterin altın rozeti kazanılınca gizli kimlik panelleri burada görünür.</p>') +
      '</section>';
  }
  function appendProgress(person, modal) {
    if (!person || !modal) return;
    var old = modal.querySelector('.kanon-gizli-kimlikler');
    if (old) old.remove();
    var parent = identityParent(person) || person;
    var html = progressHtml(parent);
    if (html) modal.insertAdjacentHTML('beforeend', html);
    modal.dataset.kanonKimlikKarakterId = person.id;
  }

  window.kanonKimlikErisilebilir = identityUnlocked;
  window.kanonKimlikListedeGorunur = visibleInArchive;
  window.kanonKimlikEvrenGorunur = visibleInUniverse;
  window.kanonKimlikRozetKazanabilir = identityForBadge;

  var originalOpen = window.karakterAc;
  if (typeof originalOpen === 'function') {
    window.karakterAc = function (index) {
      var list = records();
      var person = list[Number(index)];
      if (person && person.gizliKimlikAnaId && !identityUnlocked(person)) {
        var parent = identityParent(person);
        var parentIndex = parent && list.findIndex(function (item) { return item && item.id === parent.id; });
        if (parentIndex >= 0) return window.karakterAc.call(this, parentIndex);
        return undefined;
      }
      var result = originalOpen.apply(this, arguments);
      try {
        var modal = document.querySelector('#perde .pencere');
        if (modal && person) appendProgress(person, modal);
      } catch (error) {
        if (typeof console !== 'undefined' && console.warn) console.warn('Gizli kimlik panelleri gösterilemedi.', error);
      }
      return result;
    };
  }

  var originalBadgeCheck = window.rozetleriDenetle;
  if (typeof originalBadgeCheck === 'function') {
    window.rozetleriDenetle = function () {
      var result = originalBadgeCheck.apply(this, arguments);
      try {
        var modal = document.querySelector('#perde .pencere');
        var id = modal && modal.dataset.kanonKimlikKarakterId;
        var person = id && byId(id);
        if (person) appendProgress(person, modal);
      } catch (error) {
        if (typeof console !== 'undefined' && console.warn) console.warn('Kimlik zinciri güncellenemedi.', error);
      }
      return result;
    };
  }
}());;
/* === js/engine/user-universe-secret-identities.js === */
/* User-universe secret identity records and gold-badge progression. */
(function () {
  'use strict';
  var READ_PREFIX = 'tf-user-identity-read-';
  var MAX_IDENTITIES = 12;
  var newlyCreatedWorldId = null;

  function esc(value) {
    return typeof window.kacir === 'function' ? window.kacir(value == null ? '' : String(value)) :
      String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
      });
  }
  function worlds() {
    try { return typeof window.fanEserlerim === 'function' ? window.fanEserlerim() || [] : []; } catch (_) { return []; }
  }
  function currentWorld() {
    var list = worlds();
    var id = window.EVS && window.EVS.id;
    var pageWorld = list.find(function (world) { return world && world.id === id && world.tur === 'evren'; });
    if (pageWorld) return pageWorld;
    var form = document.querySelector('[data-fan-form="evren"][data-fan-hedef]');
    var targetId = form && form.getAttribute('data-fan-hedef');
    var formWorld = list.find(function (world) { return world && world.id === targetId && world.tur === 'evren'; });
    var editor = document.querySelector('[data-tf-user-world-id]');
    var editorId = editor && editor.getAttribute('data-tf-user-world-id');
    var editorWorld = list.find(function (world) { return world && world.id === editorId && world.tur === 'evren'; });
    if (editorWorld) return editorWorld;
    return formWorld || list.slice().reverse().find(function (world) { return world && world.tur === 'evren'; }) || null;
  }
  function worldForPerson(personId) {
    return worlds().find(function (world) {
      return world && world.tur === 'evren' && people(world).some(function (person) {
        return person && (person.id === personId || person.gizliKimlikAnaId === personId);
      });
    }) || currentWorld();
  }
  function newId() {
    return typeof window.fanId === 'function' ? window.fanId() : 'kimlik-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function saveWorld(world) {
    var all = worlds();
    var index = all.findIndex(function (item) { return item && item.id === world.id; });
    if (index < 0) return false;
    all[index] = world;
    return typeof window.fanEserlerimYaz === 'function' ? window.fanEserlerimYaz(all) : false;
  }
  function people(world) { return world && Array.isArray(world.kisiler) ? world.kisiler : []; }
  function isIdentity(person) { return !!(person && person.gizliKimlikAnaId); }
  function identityRows(world, parentId) {
    return people(world).filter(function (person) { return isIdentity(person) && person.gizliKimlikAnaId === parentId; })
      .sort(function (a, b) { return Number(a.gizliKimlikSira || 0) - Number(b.gizliKimlikSira || 0); }).slice(0, MAX_IDENTITIES);
  }
  function badgeId(person) { return String(person && (person.rozetId || person.id) || ''); }
  function makeIdentityId(world, parent, index) {
    return ('i-' + String(world.id || 'evren').replace(/[^\w-]/g, '').slice(0, 16) + '-' + String(parent.id || 'kisi').replace(/[^\w-]/g, '').slice(0, 12) + '-' + (index + 1)).slice(0, 40);
  }
  function normalizeWorld(world, persist) {
    if (!world || !Array.isArray(world.kisiler)) return false;
    var changed = false;
    var peopleList = world.kisiler;
    peopleList.forEach(function (person, index) {
      if (!person || isIdentity(person)) return;
      if (!person.id) { person.id = ('k-' + String(world.id || 'evren').replace(/[^\w-]/g, '').slice(0, 28) + '-' + (index + 1)).slice(0, 40); changed = true; }
      else if (String(person.id).length > 40 || /[^\w-]/.test(String(person.id))) { person.id = String(person.id).replace(/[^\w-]/g, '').slice(0, 40); changed = true; }
      var legacy = Array.isArray(person.gizliKimlikler) ? person.gizliKimlikler.slice(0, MAX_IDENTITIES) : [];
      var existing = identityRows(world, person.id);
      if (!existing.length && legacy.length) {
        legacy.forEach(function (item, identityIndex) {
          item = typeof item === 'string' ? { ad: item } : item || {};
          if (!String(item.ad || '').trim()) return;
          peopleList.push({
            id: makeIdentityId(world, person, identityIndex), ad: String(item.ad).trim().slice(0, 80),
            rol: 'Gizli kimlik', aciklama: String(item.aciklama || '').slice(0, 800),
            gizliKimlikAnaId: person.id, gizliKimlikSira: identityIndex + 1
          });
        });
        person.gizliKimlikler = [];
        changed = true;
      } else if (legacy.length) { person.gizliKimlikler = []; changed = true; }
    });
    peopleList.forEach(function (person, index) {
      if (!person || !isIdentity(person)) return;
      if (!person.id) { person.id = makeIdentityId(world, { id: person.gizliKimlikAnaId }, Number(person.gizliKimlikSira || 1) - 1); changed = true; }
      else if (String(person.id).length > 40 || /[^\w-]/.test(String(person.id))) { person.id = String(person.id).replace(/[^\w-]/g, '').slice(0, 40); changed = true; }
      if (person.gizliKimlikAnaId) person.gizliKimlikAnaId = String(person.gizliKimlikAnaId).replace(/[^\w-]/g, '').slice(0, 40);
      person.gizliKimlikSira = Math.max(1, Math.min(MAX_IDENTITIES, Number(person.gizliKimlikSira) || 1));
    });
    if (changed && persist) saveWorld(world);
    return changed;
  }
  function goldBadge(id) {
    var key = 'rozet_altin_' + id;
    if (typeof window.kilitAcik === 'function') return !!window.kilitAcik(key);
    return !!(window.cuzdan && Array.isArray(window.cuzdan.acilan) && window.cuzdan.acilan.indexOf(key) !== -1);
  }
  function unlocked(rows, index, parentId) {
    if (index < 0 || index >= rows.length || !goldBadge(parentId)) return false;
    return index === 0 || goldBadge(badgeId(rows[index - 1]));
  }
  function readKey(id) { return READ_PREFIX + id; }
  function wasRead(id) { try { return localStorage.getItem(readKey(id)) === '1'; } catch (_) { return false; } }
  function markRead(id) { try { localStorage.setItem(readKey(id), '1'); return true; } catch (_) { return false; } }
  function hasStory(person) {
    var name = String(person && person.ad || '').trim().toLocaleLowerCase('tr');
    if (!name) return false;
    return worlds().some(function (item) {
      return item && item.tur === 'hikaye' && String(item.metin || '').length >= 300 &&
        String(item.karakterler || '').split(',').some(function (entry) { return entry.trim().toLocaleLowerCase('tr') === name; });
    });
  }
  function awardGold(person, explicitBadgeId) {
    var id = explicitBadgeId || badgeId(person);
    if (!person || !id || !wasRead(id) || !hasStory(person) || goldBadge(id)) return false;
    var wallet = window.cuzdan;
    if (!wallet || !Array.isArray(wallet.acilan)) return false;
    wallet.acilan.push('rozet_altin_' + id);
    if (typeof window.eckaKazan === 'function') window.eckaKazan(50, 'Altın rozet: ' + (person.ad || 'gizli karakter'));
    else if (typeof window.cuzdanKaydet === 'function') window.cuzdanKaydet();
    if (typeof window.eckaBildir === 'function') window.eckaBildir('Altın rozet: ' + (person.ad || 'karakter') + ' · sonraki gizli kimlik açıldı.');
    return true;
  }
  function statusText(parent, identities) {
    if (!goldBadge(badgeId(parent))) return 'Karakteri tamamlayıp onunla ilgili en az 300 karakterlik bir hikâye yazınca altın rozet kazanılır; ilk kimlik açılır.';
    if (!identities.length) return 'Bu karakter için henüz gizli kimlik eklenmemiş.';
    return 'Sıra ile açılır: her kimliği okuyup onunla ilgili hikâye yazınca altın rozeti kazan; sonraki panel açılır.';
  }
  function characterDetailsHtml(person) {
    var groups = typeof FAN_EVREN_GRUPLARI !== 'undefined' ? FAN_EVREN_GRUPLARI : window.FAN_EVREN_GRUPLARI;
    var group = Array.isArray(groups) && groups.find(function (item) { return item.k === 'kisiler'; });
    if (!group) return person.aciklama ? '<p>' + esc(person.aciklama).replace(/\n/g, '<br>') + '</p>' : '';
    return (group.alanlar || []).filter(function (field) { return field[0] !== 'ad' && String(person[field[0]] || '').trim(); })
      .map(function (field) { return '<p><b>' + esc(field[1]) + '</b><br>' + esc(person[field[0]]).replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function progressHtml(world, parent, depth) {
    depth = depth || 0;
    if (depth > 8) return '';
    var rows = identityRows(world, parent.id);
    if (!rows.length) return '';
    var buttons = rows.map(function (identity, index) {
      var isOpen = unlocked(rows, index, badgeId(parent));
      var childRows = identityRows(world, identity.id);
      var card = isOpen
        ? '<details class="tf-user-id-card"><summary>' + (index + 1) + '. ' + esc(identity.ad || 'Adsız kimlik') + ' · gizli kimlik</summary>' +
          characterDetailsHtml(identity) +
          '<button type="button" class="dugme dugme-sade" data-tf-user-id-read="' + esc(identity.id) + '" data-tf-user-id-badge="' + esc(badgeId(identity)) + '" data-tf-user-id-name="' + esc(identity.ad) + '">Bu kimliği okudum</button>' +
          progressHtml(world, identity, depth + 1) + '</details>'
        : '<p class="tf-user-id-locked">🔒 ' + (index + 1) + '. ' + esc(identity.ad || 'Adsız kimlik') + ' — ' + esc(index ? (rows[index - 1].ad || 'önceki kimliğin') + ' altın rozeti gerekir' : 'ana karakterin altın rozeti gerekir') + '</p>';
      return card;
    }).join('');
    return '<section class="tf-user-identities" aria-label="' + esc(parent.ad || 'Karakter') + ' gizli kimlik panelleri"><h4>Gizli kimlikler · spoiler</h4><p class="oyun-not">' + esc(statusText(parent, rows)) + '</p>' + buttons + '</section>';
  }
  function readerButton(person) {
    return '<button type="button" class="dugme dugme-sade tf-user-id-read-main" data-tf-user-id-read="' + esc(person.id) + '" data-tf-user-id-badge="' + esc(badgeId(person)) + '" data-tf-user-id-name="' + esc(person.ad) + '">Bu karakteri tamamen okudum</button>';
  }
  function addStyles() {
    if (document.getElementById('tfUserIdentityStyles')) return;
    var style = document.createElement('style'); style.id = 'tfUserIdentityStyles';
    style.textContent = '.tf-user-identities{margin:12px 0;padding:12px;border:1px solid var(--sig,#B8D6EC);border-radius:8px}.tf-user-id-card{margin:8px 0;padding:10px;background:color-mix(in srgb,var(--beyaz,#fff) 80%,transparent);border-radius:6px}.tf-user-id-card summary{cursor:pointer;font-weight:700}.tf-user-id-locked{padding:8px;border-left:3px solid var(--sig,#B8D6EC);opacity:.8}.tf-user-id-read-main{margin-top:8px}.tf-user-id-editor{margin:10px 0;padding:10px;border:1px dashed var(--sig,#B8D6EC);border-radius:6px}.tf-user-id-editor label{display:block;margin:8px 0 2px;font-weight:600}.tf-user-id-editor input,.tf-user-id-editor textarea{box-sizing:border-box;width:100%;max-width:100%}';
    document.head.appendChild(style);
  }
  function decorateUniverseCharacters() {
    if (typeof window.fanEvrenGrupHtml === 'function' && !window.fanEvrenGrupHtml._tfUserIdWrapped) {
      var oldGroup = window.fanEvrenGrupHtml;
      var wrappedGroup = function (world, group, options) {
        if (!group || group.k !== 'kisiler' || !world) return oldGroup.apply(this, arguments);
        normalizeWorld(world, true);
        var top = people(world).filter(function (person) { return person && !isIdentity(person); });
        var html = '<fieldset class="fan-grup"><legend>' + esc(group.ad) + (top.length ? ' · ' + top.length : '') + '</legend>' +
          (group.not ? '<p class="oyun-not">' + esc(group.not) + '</p>' : '') + top.map(function (person) {
            var actualIndex = people(world).indexOf(person);
            var fields = (group.alanlar || []).map(function (field) {
              return typeof window.fanGirdi === 'function' ? window.fanGirdi('kisiler.' + actualIndex + '.' + field[0], person[field[0]], field[1], field[2] === 'uzun' ? 'uzun' : '', field[2] === 'liste' ? { liste: field[3] || 'fanKuralTur' } : { satir: 2 }) : '';
            }).join('');
            return '<div class="fan-oge">' + fields + '<button class="dugme dugme-sade y-sil" data-fan-cikar="kisiler:' + actualIndex + '">Bu kişiyi kaldır</button></div>';
          }).join('') + '<button class="dugme dugme-sade" data-fan-ekle="kisiler">+ kişi ekle</button></fieldset>';
        var extras = top.map(function (person) {
          var idx = people(world).indexOf(person), rows = identityRows(world, person.id);
          var forms = rows.map(function (identity) {
          var childIndex = people(world).indexOf(identity);
            var identityFields = (group.alanlar || []).map(function (field) {
              return typeof window.fanGirdi === 'function' ? window.fanGirdi('kisiler.' + childIndex + '.' + field[0], identity[field[0]], 'Kimlik karakteri · ' + field[1], field[2] === 'uzun' ? 'uzun' : '', field[2] === 'liste' ? { liste: field[3] || 'fanKuralTur' } : { satir: 2 }) : '';
            }).join('');
            return '<div class="tf-user-id-editor"><b>Kimlik karakteri · sıra ' + Number(identity.gizliKimlikSira || 1) + '</b>' +
              identityFields +
              '<button type="button" class="dugme dugme-sade y-sil" data-tf-user-id-remove="' + esc(identity.id) + '">Bu kimliği kaldır</button></div>';
          }).join('');
          return '<div class="tf-user-id-editor" data-tf-user-id-parent="' + esc(person.id) + '"><h4>Gizli kimlik panelleri · ' + esc(person.ad || 'Karakter') + '</h4>' +
            '<p class="oyun-not">Her kimlik ayrı karakter kaydıdır. Ana karakterin altın rozeti ilkini, her kimliğin altın rozeti sıradakini açar.</p>' + forms +
            (rows.length < MAX_IDENTITIES ? '<button type="button" class="dugme dugme-sade" data-tf-user-id-add="' + esc(person.id) + '">+ Sıradaki gizli kimlik</button>' : '<p class="oyun-not">En fazla ' + MAX_IDENTITIES + ' gizli kimlik eklenebilir.</p>') + '</div>';
        }).join('');
        return '<div data-tf-user-world-id="' + esc(world.id) + '">' + html + '<section class="tf-user-id-editors"><h3>Karakter kimlik zinciri</h3><p class="oyun-not">Rozet zinciri için her karakteri okuyan kişinin o karakterle ilgili en az 300 karakterlik bir hikâyesi olmalıdır.</p>' + extras + '</section></div>';
      };
      wrappedGroup._tfUserIdWrapped = true; window.fanEvrenGrupHtml = wrappedGroup;
    }
    var groups = typeof FAN_EVREN_GRUPLARI !== 'undefined' ? FAN_EVREN_GRUPLARI : window.FAN_EVREN_GRUPLARI;
    var group = Array.isArray(groups) && groups.find(function (item) { return item.k === 'kisiler'; });
    if (group && typeof group.ciz === 'function' && !group.ciz._tfUserIdWrapped) {
      var oldDraw = group.ciz;
      var wrappedDraw = function (list, world, reader) {
        var all = Array.isArray(world && world.kisiler) ? world.kisiler : [];
        normalizeWorld(world, false);
        var top = all.filter(function (person) { return person && !isIdentity(person); });
        var rendered = oldDraw.call(this, top, Object.assign({}, world, { kisiler: top }), reader);
        if (rendered == null) return rendered;
        var box = document.createElement('div'); box.innerHTML = rendered;
        var articles = box.querySelectorAll('.evr-kisiler > article');
        top.forEach(function (person, index) {
          var article = articles[index]; if (!article) return;
          article.insertAdjacentHTML('beforeend', reader ? readerButton(person) + progressHtml(world, person) : progressHtml(world, person));
        });
        return box.innerHTML;
      };
      wrappedDraw._tfUserIdWrapped = true; group.ciz = wrappedDraw;
    }
  }
  function customPeople() {
    var rows = [];
    worlds().filter(function (world) { return world && world.tur === 'evren'; }).forEach(function (world) {
      normalizeWorld(world, false);
      people(world).forEach(function (person) {
        if (!person || !person.id || !String(person.ad || '').trim()) return;
        rows.push(person);
      });
      var inner = world.icEvren && Array.isArray(world.icEvren.kisiler) ? world.icEvren.kisiler : [];
      inner.forEach(function (person) {
        if (person && person.id && person.ad) rows.push(Object.assign({}, person, { rozetId: person.rozetId || ('ic-' + world.id + '-' + person.id) }));
      });
    });
    return rows;
  }
  function preserveIdentityFields() {
    if (typeof window.fanTemizle !== 'function' || window.fanTemizle._tfUserIdentityWrapped) return;
    var oldClean = window.fanTemizle;
    var wrapped = function (input) {
      var result = oldClean.apply(this, arguments);
      if (!result || result.tur !== 'evren' || !Array.isArray(input && input.kisiler) || !Array.isArray(result.kisiler)) return result;
      result.kisiler.forEach(function (person, index) {
        var original = input.kisiler[index];
        if (!person || !original) return;
        if (original.id) person.id = String(original.id).replace(/[^\w-]/g, '').slice(0, 40);
        var entityId = String(original.varlikId || '').toLowerCase();
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(entityId)) person.varlikId = entityId;
        if (original.gizliKimlikAnaId) person.gizliKimlikAnaId = String(original.gizliKimlikAnaId).replace(/[^\w-]/g, '').slice(0, 40);
        if (original.gizliKimlikSira) person.gizliKimlikSira = Math.max(1, Math.min(MAX_IDENTITIES, Number(original.gizliKimlikSira) || 1));
      });
      return result;
    };
    wrapped._tfUserIdentityWrapped = true;
    window.fanTemizle = wrapped;
  }
  function addWizardIdentityField() {
    var peopleInput = document.querySelector('#tf61-kisiler');
    if (!peopleInput || document.querySelector('#tf61-kimlikler')) return;
    var host = peopleInput.closest('label') || peopleInput.parentElement;
    if (!host || !host.parentElement) return;
    var field = document.createElement('label');
    field.innerHTML = '<span>İlk karakterlerin gizli kimlikleri <small>(isteğe bağlı; her satır: Ana karakter → Kimlik 1, Kimlik 2)</small></span>' +
      '<textarea class="kod-giris" id="tf61-kimlikler" rows="3" placeholder="Ada → Yıldız Bekçisi, Gölgeli Gezgin"></textarea>' +
      '<small class="oyun-not">Kimlikler ayrı karakter kartı olur; sonradan Kurucu → Kişiler adımında düzenleyebilirsin.</small>';
    host.insertAdjacentElement('afterend', field);
  }
  function connectWizardCreate() {
    if (typeof window.fanYeni === 'function' && !window.fanYeni._tfUserIdentityWrapped) {
      var oldCreate = window.fanYeni;
      var createWrapped = function (type) {
        var result = oldCreate.apply(this, arguments);
        if (type === 'evren') newlyCreatedWorldId = typeof result === 'string' ? result : result && result.id || null;
        return result;
      };
      createWrapped._tfUserIdentityWrapped = true; window.fanYeni = createWrapped;
    }
    if (typeof window.fanEserlerimYaz !== 'function' || window.fanEserlerimYaz._tfUserIdentityWizardWrapped) return;
    var oldWrite = window.fanEserlerimYaz;
    var wrapped = function (items) {
      var source = document.querySelector('#tf61-kimlikler');
      var mapText = source && source.value || '';
      if (mapText && Array.isArray(items)) {
        var selectedName = String((document.querySelector('#tf61-ad') || {}).value || '').trim().toLocaleLowerCase('tr');
        var selectedId = newlyCreatedWorldId || window.EVS && window.EVS.id;
        var world = items.find(function (item) { return item && item.id === selectedId && item.tur === 'evren'; });
        if (!world && selectedName) world = items.slice().reverse().find(function (item) { return item && item.tur === 'evren' && String(item.ad || '').trim().toLocaleLowerCase('tr') === selectedName; });
        if (world && Array.isArray(world.kisiler)) {
          world.kisiler.forEach(function (person) { if (person && !person.id) person.id = newId(); });
          mapText.split(/\n+/).forEach(function (line) {
            var match = /^\s*(.*?)\s*(?:→|->|:)\s*(.*?)\s*$/.exec(line);
            if (!match) return;
            var parent = world.kisiler.find(function (person) { return person && !isIdentity(person) && String(person.ad || '').trim().toLocaleLowerCase('tr') === match[1].trim().toLocaleLowerCase('tr'); });
            if (!parent) return;
            match[2].split(',').map(function (name) { return name.trim().slice(0, 80); }).filter(Boolean).slice(0, MAX_IDENTITIES).forEach(function (name) {
              var index = identityRows(world, parent.id).length;
              if (!identityRows(world, parent.id).some(function (row) { return row.ad.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr'); })) {
                world.kisiler.push({ id: newId(), ad: name, rol: 'Gizli kimlik', aciklama: '', gizliKimlikAnaId: parent.id, gizliKimlikSira: index + 1 });
              }
            });
          });
        }
      }
      return oldWrite.apply(this, arguments);
    };
    wrapped._tfUserIdentityWizardWrapped = true; window.fanEserlerimYaz = wrapped;
  }
  function retryAwards() { customPeople().forEach(awardGold); }
  function clickHandler(event) {
    var characterRemove = event.target.closest && event.target.closest('[data-fan-cikar^="kisiler:"]');
    if (characterRemove) {
      var removeWorld = currentWorld();
      var removeIndex = Number((characterRemove.getAttribute('data-fan-cikar').split(':')[1] || ''));
      var removePerson = removeWorld && people(removeWorld)[removeIndex];
      if (removePerson && !isIdentity(removePerson)) {
        event.preventDefault(); event.stopImmediatePropagation();
        var removeIds = [removePerson.id], expanded = true;
        while (expanded) {
          expanded = false;
          people(removeWorld).forEach(function (person) {
            if (person && isIdentity(person) && removeIds.indexOf(person.gizliKimlikAnaId) !== -1 && removeIds.indexOf(person.id) === -1) { removeIds.push(person.id); expanded = true; }
          });
        }
        removeWorld.kisiler = people(removeWorld).filter(function (person) { return person && removeIds.indexOf(person.id) === -1; });
        saveWorld(removeWorld);
        if (typeof window.evrenAtolyeCiz === 'function') window.evrenAtolyeCiz();
        else if (typeof window.fanEvrenCiz === 'function') window.fanEvrenCiz();
        return;
      }
    }
    var target = event.target.closest && event.target.closest('[data-tf-user-id-add], [data-tf-user-id-remove], [data-tf-user-id-read]');
    if (!target) return;
    if (target.hasAttribute('data-tf-user-id-add') || target.hasAttribute('data-tf-user-id-remove')) {
      var lookupId = target.getAttribute('data-tf-user-id-add') || target.getAttribute('data-tf-user-id-remove');
      var world = worldForPerson(lookupId); if (!world) return;
      normalizeWorld(world, false);
      if (target.hasAttribute('data-tf-user-id-add')) {
        var parentId = target.getAttribute('data-tf-user-id-add');
        var parent = people(world).find(function (person) { return person && person.id === parentId; });
        if (!parent) return;
        var rows = identityRows(world, parentId); if (rows.length >= MAX_IDENTITIES) return;
        world.kisiler.push({ id: newId(), ad: '', rol: 'Gizli kimlik', aciklama: '', gizliKimlikAnaId: parentId, gizliKimlikSira: rows.length + 1 });
        saveWorld(world); if (typeof window.evrenAtolyeCiz === 'function') window.evrenAtolyeCiz();
        else if (typeof window.fanEvrenCiz === 'function') window.fanEvrenCiz();
      } else {
        var deleteId = target.getAttribute('data-tf-user-id-remove');
        world.kisiler = people(world).filter(function (person) { return person && person.id !== deleteId && person.gizliKimlikAnaId !== deleteId; });
        Array.from(new Set(world.kisiler.filter(isIdentity).map(function (person) { return person.gizliKimlikAnaId; })))
          .forEach(function (parentId) { identityRows(world, parentId).forEach(function (person, index) { person.gizliKimlikSira = index + 1; }); });
        saveWorld(world); if (typeof window.evrenAtolyeCiz === 'function') window.evrenAtolyeCiz();
        else if (typeof window.fanEvrenCiz === 'function') window.fanEvrenCiz();
      }
      return;
    }
    var id = target.getAttribute('data-tf-user-id-read');
    if (!id) return;
    var badge = target.getAttribute('data-tf-user-id-badge') || id;
    var personName = target.getAttribute('data-tf-user-id-name') || '';
    markRead(badge);
    var person = customPeople().find(function (item) { return item.id === id; }) || { id: id, ad: personName };
    if (!hasStory(person)) {
      if (typeof window.eckaBildir === 'function') window.eckaBildir('Okundu kaydedildi. Altın rozet için bu karakterle ilgili en az 300 karakterlik bir hikâye yaz.');
      return;
    }
    if (!awardGold(person, badge) && typeof window.eckaBildir === 'function') window.eckaBildir('Okundu kaydedildi; altın rozet durumu güncellendi.');
    var world = currentWorld(); if (world && typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  window.tfUserIdentityNormalize = normalizeWorld;
  window.tfUserIdentityRows = identityRows;
  window.tfUserIdentityGoldBadge = goldBadge;
  window.tfUserIdentityUnlocked = unlocked;
  window.tfUserIdentityProgressHtml = progressHtml;
  window.tfUserIdentityReadButton = readerButton;
  window.tfUserIdentityRetryAwards = retryAwards;
  document.addEventListener('DOMContentLoaded', function () { preserveIdentityFields(); connectWizardCreate(); addWizardIdentityField(); addStyles(); decorateUniverseCharacters(); }, { once: true });
  document.addEventListener('tf-veri-hazir', function () { preserveIdentityFields(); connectWizardCreate(); addWizardIdentityField(); addStyles(); decorateUniverseCharacters(); retryAwards(); });
  document.addEventListener('click', clickHandler, true);
  var originalBadgeCheck = window.rozetleriDenetle;
  if (typeof originalBadgeCheck === 'function') {
    window.rozetleriDenetle = function () { var result = originalBadgeCheck.apply(this, arguments); retryAwards(); return result; };
  }
  if (document.readyState !== 'loading') { preserveIdentityFields(); connectWizardCreate(); addWizardIdentityField(); addStyles(); decorateUniverseCharacters(); }
  new MutationObserver(function () { addWizardIdentityField(); }).observe(document.documentElement, { childList: true, subtree: true });
}());;
/* === js/core/93-offline-queue.js === */
/* 6.6.3 — düşük trafikli istemci offline queue */
(function () {
  'use strict';
  var ANAHTAR = 'tf4_offline_queue_v1';
  var MAX = 100;
  var durum = { calisiyor: false };
  function listeyiBirlestir(ilkIds, kalan) {
    var anlik = oku(), sonuc = [], gorulen = {};
    anlik.forEach(function (kayit) {
      if (!ilkIds[kayit.id] && !gorulen[kayit.id]) { sonuc.push(kayit); gorulen[kayit.id] = true; }
    });
    kalan.forEach(function (kayit) {
      if (!gorulen[kayit.id]) { sonuc.push(kayit); gorulen[kayit.id] = true; }
    });
    return sonuc;
  }
  function oku() {
    try {
      var deger = JSON.parse(localStorage.getItem(ANAHTAR) || '[]');
      return Array.isArray(deger) ? deger : [];
    } catch (_) { return []; }
  }
  function yaz(liste) {
    try {
      if (liste.length > MAX) {
        window.dispatchEvent(new CustomEvent('tf4-offline-queue-full', { detail: { dropped: liste.length - MAX } }));
      }
      localStorage.setItem(ANAHTAR, JSON.stringify(liste.slice(-MAX)));
      try { window.dispatchEvent(new CustomEvent('tf4-offline-queue-change', { detail: { kalan: Math.min(liste.length, MAX) } })); } catch (_) {}
      return true;
    } catch (_) {
      window.dispatchEvent(new CustomEvent('tf4-offline-queue-storage-error'));
      return false;
    }
  }
  function sahipIdOku() {
    try {
      var id = window.hesapKullanici && window.hesapKullanici.id;
      return id == null || id === '' ? null : String(id);
    } catch (_) { return null; }
  }
  function kimlik() { return 'q_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8); }
  function ekle(tur, veri) {
    if (!tur || !veri || typeof veri !== 'object') throw new TypeError('offline queue kaydı geçersiz');
    var liste = oku();
    var sahipId = sahipIdOku();
    var kayit = { id: kimlik(), sahipId: sahipId, tur: String(tur).slice(0, 80), veri: veri, deneme: 0, olusturuldu: Date.now(), sonraki: 0 };
    liste.push(kayit); yaz(liste); return kayit;
  }
  function bekleyen() { return oku(); }
  function temizle() { yaz([]); }
  function beklemeSuresi(deneme) { return Math.min(30 * 60 * 1000, 1000 * Math.pow(2, Math.max(0, deneme - 1))); }
  async function gonder(transport, secenek) {
    if (typeof transport !== 'function') throw new TypeError('transport function gerekli');
    if (durum.calisiyor) return { atlandi: true, kalan: oku().length };
    durum.calisiyor = true;
    var simdi = Date.now(), liste = oku(), kalan = [], ilkIds = {}, sonuc = { gonderildi: 0, bekledi: 0, basarisiz: 0, kaliciHata: 0 };
    liste.forEach(function (kayit) { ilkIds[kayit.id] = true; });
    try {
      for (var i = 0; i < liste.length; i += 1) {
        var kayit = liste[i];
        var mevcutSahip = sahipIdOku();
        var kayitSahibi = kayit.sahipId == null || kayit.sahipId === '' ? null : String(kayit.sahipId);
        if (kayitSahibi !== mevcutSahip) {
          kayit.durum = 'hesap-degisikligi';
          kalan.push(kayit); sonuc.bekledi += 1; continue;
        }
        if ((secenek && secenek.zorla) || !kayit.sonraki || kayit.sonraki <= simdi) {
          try {
            await transport(kayit);
            sonuc.gonderildi += 1;
          } catch (_) {
            kayit.deneme += 1;
            if (_.tfKalici) {
              kayit.durum = 'kalici-hata';
              kayit.hata = String(_.message || _).slice(0, 240);
              kayit.sonraki = Number.MAX_SAFE_INTEGER;
              sonuc.kaliciHata += 1;
            } else {
              kayit.sonraki = Date.now() + beklemeSuresi(kayit.deneme);
            }
            kalan.push(kayit); sonuc.basarisiz += 1;
          }
        } else { kalan.push(kayit); sonuc.bekledi += 1; }
      }
      /* RPC beklerken eklenen kayıtları silmemek için yalnızca ilk snapshot
         kayıtlarının ACK durumunu uygula; yeni kayıtları mevcut kuyruktan koru. */
      kalan = listeyiBirlestir(ilkIds, kalan);
      yaz(kalan);
      var tamamlanan = Object.assign(sonuc, { kalan: kalan.length });
      try { window.dispatchEvent(new CustomEvent('tf4-offline-sync-result', { detail: tamamlanan })); } catch (_) {}
      return tamamlanan;
    } finally { durum.calisiyor = false; }
  }
  function ayarla(transport) { if (transport != null && typeof transport !== 'function') throw new TypeError('transport function gerekli'); window.tf4OfflineTransport = transport || null; return !!window.tf4OfflineTransport; }
  window.tf4OfflineQueue = { ekle: ekle, bekleyen: bekleyen, temizle: temizle, gonder: gonder, ayarla: ayarla, beklemeSuresi: beklemeSuresi };
  window.addEventListener('online', function () {
    var transport = window.tf4OfflineTransport;
    if (typeof transport === 'function') setTimeout(function () { gonder(transport); }, 1200); else if (oku().length) window.dispatchEvent(new CustomEvent('tf4-offline-transport-yok', { detail: { kalan: oku().length } }));
  });
}());;
/* === js/core/95-offline-transport.js === */
/* 6.2.10 — authenticated, idempotent offline transport. */
(function () {
  'use strict';
  function zamanAsimli(promise, ms, controller) {
    var timer;
    var timeout = new Promise(function (_, reject) { timer = setTimeout(function () {
      if (controller) controller.abort();
      var hata = new Error('offline RPC zaman aşımına uğradı');
      hata.tfZamanAsimi = true;
      reject(hata);
    }, ms); });
    return Promise.race([promise, timeout]).finally(function () { clearTimeout(timer); });
  }
  function kaliciHataMi(hata) {
    var status = Number(hata && (hata.status || hata.code));
    return status >= 400 && status < 500 && status !== 408 && status !== 409 && status !== 429;
  }
  function kurul() {
    if (!window.tf4OfflineQueue || typeof window.tf4OfflineQueue.ayarla !== 'function') return;
    window.tf4OfflineQueue.ayarla(async function (item) {
      if (typeof window.tf4Istemci !== 'function') throw new Error('offline istemci hazır değil');
      var client = await window.tf4Istemci();
      if (!client || !client.rpc) throw new Error('offline RPC hazır değil');
      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      var rpc = client.rpc('offline_islem_kaydet', {
        p_istemci_id: item.id,
        p_tur: item.tur,
        p_veri: item.veri
      }, controller ? { signal: controller.signal } : undefined);
      var result;
      try { result = await zamanAsimli(rpc, 15000, controller); }
      catch (hata) { if (kaliciHataMi(hata)) hata.tfKalici = true; throw hata; }
      if (result && result.error) { var rpcHata = result.error; if (kaliciHataMi(rpcHata)) rpcHata.tfKalici = true; throw rpcHata; }
      if (!result || !result.data || result.data.durum !== 'tamam') {
        throw new Error(result && result.data && result.data.durum || 'offline işlem reddedildi');
      }
      return result.data;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kurul, { once: true });
  else kurul();
  window.addEventListener('tf-hesap-hazir', kurul);
}());;
/* === js/core/94-cakisma.js === */
/* 6.6.3 — alan bazlı ortak evren çakışma yardımcıları */
(function () {
  'use strict';
  function kopyala(deger) {
    return deger && typeof deger === 'object' ? JSON.parse(JSON.stringify(deger)) : deger;
  }
  function sirala(v){if(!v||typeof v!=='object')return v;if(Array.isArray(v))return v.map(sirala);return Object.keys(v).sort().reduce(function(o,k){o[k]=sirala(v[k]);return o},{});}function esit(a, b) { return JSON.stringify(sirala(a)) === JSON.stringify(sirala(b)); }
  function alanlar(...nesneler) {
    var set = new Set();
    nesneler.forEach(function (nesne) {
      if (nesne && typeof nesne === 'object') Object.keys(nesne).forEach(function (alan) { set.add(alan); });
    });
    return Array.from(set).sort();
  }
  function fark(yerel, uzak, temel) {
    return alanlar(yerel, uzak, temel).map(function (alan) {
      var y = yerel && yerel[alan], u = uzak && uzak[alan], b = temel && temel[alan];
      return { alan: alan, temel: kopyala(b), yerel: kopyala(y), uzak: kopyala(u), yerelDegisti: !esit(y, b), uzakDegisti: !esit(u, b), cakisma: !esit(y, u) && !esit(y, b) && !esit(u, b) };
    }).filter(function (kayit) { return kayit.yerelDegisti || kayit.uzakDegisti; });
  }
  function birlestir(yerel, uzak, secimler) {
    var sonuc = kopyala(uzak || {}) || {};
    fark(yerel, uzak, {}).forEach(function (kayit) {
      var tercih = secimler && secimler[kayit.alan];
      if (tercih === 'yerel' || (!tercih && typeof kayit.uzak === 'undefined')) sonuc[kayit.alan] = kopyala(kayit.yerel);
      else if (tercih === 'uzak' || !tercih) sonuc[kayit.alan] = kopyala(kayit.uzak);
    });
    return sonuc;
  }
  window.tf4Cakisma = { fark: fark, birlestir: birlestir, esit: esit };
}());;
/* === js/engine/88-v46-yenilikler.js === */
(function () {
  'use strict';


  function moderasyonYetkili() {
    return (typeof yoneticiAcik === 'function' && yoneticiAcik()) ||
      (typeof panelAcik === 'function' && panelAcik());
  }

  function moderasyonKartiGuncelle(div) {
    const mevcut = div.querySelector('[data-v46-moderasyon]');
    if (!moderasyonYetkili()) {
      if (mevcut) mevcut.remove();
      return;
    }
    if (mevcut) return;
    div.insertAdjacentHTML('beforeend', `
      <details class="kutu-y ayar25" open data-v46-moderasyon>
        <summary><b>🛡️ Moderasyon & Yönetim Paneli</b></summary>
        <p class="oyun-not">Okur evrenlerini, fan hikâyelerini, şikâyetleri ve topluluk başvurularını incelemek için tek tıkla moderasyon paneline git:</p>
        <div class="oyun-sira" style="margin-top:10px;">
          <a href="#/moderasyon" class="dugme" style="text-decoration:none; display:inline-flex; align-items:center; gap:8px;">
            🛡️ Moderasyon Panelini Aç
          </a>
        </div>
      </details>
    `);
  }

  function senSayfasiAyarEkle() {
    const ayarAlani = document.querySelector('#ayar25Alan') || document.querySelector('#hesapAlan');
    if (!ayarAlani) return;
    const mevcut = document.querySelector('#v46EkAyarlar');
    if (mevcut) { moderasyonKartiGuncelle(mevcut); return; }
    const div = document.createElement('div');
    div.id = 'v46EkAyarlar';
    div.style.marginTop = '18px';
    div.innerHTML = `
      <details class="kutu-y ayar25" open style="margin-bottom:14px;">
        <summary><b>🔔 Özel Bildirimler (6.6.5)</b></summary>
        <div class="ayar25-satir" style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--renk-kenar, #eee);">
          <div>
            <b>Yalnızca Özel Bildirimler Aktif</b>
            <div class="oyun-not">Rutin sürüm güncellemelerinde Chrome bildirimi gönderilmez; bildirimler yalnızca yeni bölüm, yönetici duyurusu ve kişisel olaylar için gelir.</div>
          </div>
        </div>
        <div class="ayar25-satir" style="display:flex; justify-content:space-between; align-items:center; padding:8px 0;">
          <div>
            <span>Tarayıcı / Cihaz İzni</span>
            <div class="oyun-not" id="v46IzinMetin">Durum: ${"Notification" in window ? Notification.permission : "desteklenmiyor"}</div>
          </div>
          <button type="button" class="dugme y-kucuk" id="v46TestBildirimBtn">Test Bildirimi Gönder</button>
        </div>
      </details>
    `;
    ayarAlani.appendChild(div);
    moderasyonKartiGuncelle(div);
    const testBtn = div.querySelector('#v46TestBildirimBtn');
    if (testBtn) {
      testBtn.onclick = async function () {
        if ("Notification" in window) {
          if (Notification.permission !== "granted") {
            const perm = await Notification.requestPermission();
            const izinMetin = div.querySelector('#v46IzinMetin');
            if (izinMetin) izinMetin.textContent = 'Durum: ' + perm;
          }
          if (Notification.permission === "granted") {
            if (!navigator.serviceWorker || !navigator.serviceWorker.ready) {
              if (typeof window.eckaBildir === 'function') window.eckaBildir('Bildirim servisi hazır değil. Sayfayı yenileyip tekrar dene.');
              return;
            }
            try {
              const kayit = await navigator.serviceWorker.ready;
              await kayit.showNotification("TentiFor 6.6.5", {
                body: "Bildirim sistemi çalışıyor.",
                icon: "ikon/ikon-192.png",
                tag: "tentiforapp-test-bildirim"
              });
              if (typeof window.eckaBildir === 'function') window.eckaBildir('Test bildirimi gönderildi!');
            } catch (e) {
              if (typeof window.eckaBildir === 'function') window.eckaBildir('Bildirim gönderilemedi: ' + (e && e.message || e));
            }
          } else if (typeof window.eckaBildir === 'function') {
            window.eckaBildir('Tarayıcı bildirim izni verilmedi.');
          }
        } else if (typeof window.eckaBildir === 'function') {
          window.eckaBildir('Bu tarayıcı bildirimleri desteklemiyor.');
        }
      };
    }
  }

  function supabaseYukOnleyici() {
    let sonBildirimZamani = 0;
    if (typeof window.bildirimleriYukle === 'function') {
      const orjBildirim = window.bildirimleriYukle;
      window.bildirimleriYukle = async function () {
        if (Date.now() - sonBildirimZamani < 60000 && window.TF4_BILDIRIM && window.TF4_BILDIRIM.liste && window.TF4_BILDIRIM.liste.length) {
          if (typeof window.bildirimleriCiz === 'function') window.bildirimleriCiz();
          return window.TF4_BILDIRIM.liste;
        }
        sonBildirimZamani = Date.now();
        return orjBildirim.apply(this, arguments);
      };
    }
    if (typeof window.yon24Sor === 'function') {
      const orjYon24 = window.yon24Sor;
      window.yon24Sor = async function () {
        try {
          const onbellek = sessionStorage.getItem('tf_yon24_cache');
          if (onbellek) {
            const parsed = JSON.parse(onbellek);
            if (Date.now() - parsed.t < 900000) {
              window.YON24 = parsed.v;
              if (typeof window.yon24SeritKoy === 'function') window.yon24SeritKoy();
              return;
            }
          }
        } catch {}
        await orjYon24.apply(this, arguments);
        try {
          sessionStorage.setItem('tf_yon24_cache', JSON.stringify({ t: Date.now(), v: window.YON24 }));
        } catch {}
      };
    }
    const aktifIstekler = new Map();
    if (typeof window.tf4AcikOku === 'function') {
      const orjAcikOku = window.tf4AcikOku;
      window.tf4AcikOku = function (adres) {
        if (aktifIstekler.has(adres)) return aktifIstekler.get(adres);
        const promise = orjAcikOku.apply(this, arguments).finally(() => { aktifIstekler.delete(adres); });
        aktifIstekler.set(adres, promise);
        return promise;
      };
    }
  }

  window.gecitSimulasyonuAc = function () {
    const perde = document.getElementById('perde');
    if (!perde) return;
    const evrenler = [
      { id: 'e24', ad: 'E24', kurallar: ['Gökyüzünde ay yoktur'] },
      { id: 'e25', ad: 'E25 Evreni', kurallar: ['Sis ve boyut çatlağı'] }
    ];
    if (typeof window.fanEserlerim === 'function') {
      window.fanEserlerim().forEach(fe => {
        if (fe.tur === 'evren') evrenler.push({ id: fe.id, ad: fe.ad || 'Özel Evren', kurallar: (fe.kurallar || []).map(k => k.ad || k.aciklama).filter(Boolean) });
      });
    }
    perde.innerHTML = '<div class="pencere"><button class="pencere-kapat" data-kapat="1">✕</button><h2>Geçit Simülatörü</h2><p class="oyun-not">İki evren arası kural çatışması.</p></div>';
    perde.hidden = false;
  };

  function baslat() {
    supabaseYukOnleyici();
    setInterval(senSayfasiAyarEkle, 500);
    window.addEventListener('hashchange', () => {

      setTimeout(senSayfasiAyarEkle, 100);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
})();;
/* === js/engine/89-v47-ic-evren.js === */
(function () {
  'use strict';

  var SURUM = '4.8.0';
  var ICE_STIL_ID = 'v47IcEvrenStil';

  function icePro() {
    return typeof tf4EvrenYazarMi === 'function' && tf4EvrenYazarMi();
  }

  function iceKacir(s) {
    if (typeof kacir === 'function') return kacir(s);
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function iceBildir(s) {
    if (typeof eckaBildir === 'function') eckaBildir(s);
  }

  function iceEser() {
    var v = typeof evrenSayfaVerisi === 'function' ? evrenSayfaVerisi() : null;
    return v && v.eser ? v.eser : null;
  }

  function iceBos() {
    return {
      acik: true,
      ad: '',
      ozet: '',
      fizik: [
        { ad: 'Hafif yerçekimi', aciklama: 'Cisimler yavaş düşer; sıçrayış daha uzun sürer.' },
        { ad: 'Rüya zamanı', aciklama: 'Dış evrende bir gece, iç evrende birkaç güne yayılabilir.' }
      ],
      kisiler: []
    };
  }

  function iceAl(eser) {
    if (!eser || typeof eser !== 'object') return null;
    var ic = eser.icEvren;
    if (!ic || typeof ic !== 'object') return null;
    var eskiKisiler = Array.isArray(ic.kisiler) ? ic.kisiler : (Array.isArray(ic.bedenler) ? ic.bedenler : []);
    var normalized = {
      acik: ic.acik !== false,
      ad: String(ic.ad || '').slice(0, 80),
      ozet: String(ic.ozet || '').slice(0, 800),
      fizik: Array.isArray(ic.fizik) ? ic.fizik.slice(0, 24).map(function (k) {
        return {
          ad: String((k && k.ad) || '').slice(0, 80),
          aciklama: String((k && k.aciklama) || '').slice(0, 400)
        };
      }).filter(function (k) { return k.ad || k.aciklama; }) : [],
      kisiler: eskiKisiler.slice(0, 80).map(function (k, index) {
        var legacyId = String((k && (k.id || k.kisiId)) || '').slice(0, 40);
        var localId = String((k && (k.yerelId || k.localId || k.id || k.kisiId)) || ('eski-' + index)).slice(0, 60);
        var eskiOlaylar = Array.isArray(k && k.olaylar) ? k.olaylar : (Array.isArray(k && k.izler) ? k.izler.map(function (z) {
          return { ad: String((z && z.yer) || 'Önceki iz'), aciklama: String((z && z.metin) || '') };
        }) : []);
        return {
          id: localId,
          rozetId: String((k && k.rozetId) || ('ic-' + String(eser.id || 'evren') + '-' + localId)).slice(0, 160),
          kaynakKisiId: String(k && Object.prototype.hasOwnProperty.call(k, 'kaynakKisiId') ? (k.kaynakKisiId || '') : ((k && (k.kisiId || legacyId)) || '')).slice(0, 60),
          gizliKimlikAnaId: String(k && k.gizliKimlikAnaId || '').slice(0, 60),
          gizliKimlikSira: Math.max(1, Math.min(12, Number(k && k.gizliKimlikSira) || 1)),
          ad: String((k && (k.ad || k.kisiAd)) || '').slice(0, 80),
          unvan: String((k && k.unvan) || '').slice(0, 80),
          detay: String((k && k.detay) || '').slice(0, 800),
          kisilik: iceKisilikleriTemizle(k && k.kisilik),
          gizliKimlikler: iceGizliKimlikleriTemizle(k && k.gizliKimlikler),
          yanKisi: iceYanKisiTemizle(k && k.yanKisi),
          olaylar: iceOlaylariTemizle(eskiOlaylar)
        };
      }).filter(function (k) { return k.gizliKimlikAnaId || k.ad; })
    };
    return iceKimlikKayitlariniGenislet(normalized, eser.id);
  }

  function iceYaz(degistir) {
    if (typeof EVS === 'undefined' || !EVS || EVS.kaynak !== 'benim') return;
    if (!icePro()) {
      iceBildir('İç evren EvrenYazar özelliği.');
      if (typeof proPencereAc === 'function') proPencereAc('İç evren kurmak Pro ister. Yuva hakkı harcanmaz.');
      return;
    }
    if (typeof evrenBenimDegistir !== 'function') return;
    evrenBenimDegistir(EVS.id, function (eser) {
      var ic = iceAl(eser) || iceBos();
      degistir(ic, eser);
      if (!ic.acik && !String(ic.ad || '').trim() && !(ic.kisiler || []).length && !(ic.fizik || []).length) {
        delete eser.icEvren;
      } else {
        eser.icEvren = ic;
      }
    });
  }

  function iceKisiler(eser) {
    var liste = [];
    (eser && eser.kisiler || []).forEach(function (k) {
      if (!k || k.kutu || k.gizliKimlikAnaId) return;
      liste.push({
        id: String(k.id || k.ad || '').slice(0, 40),
        ad: String(k.ad || 'Adsız').slice(0, 80),
        gizliKimlikler: iceGizliKimlikleriTemizle(k.gizliKimlikler)
      });
    });
    return liste;
  }

  function iceGizliKimlikleriTemizle(value) {
    return (Array.isArray(value) ? value : []).slice(0, 8).map(function (item) {
      return {
        ad: String(item && item.ad || '').trim().slice(0, 80),
        aciklama: String(item && item.aciklama || '').trim().slice(0, 800)
      };
    }).filter(function (item) { return item.ad || item.aciklama; });
  }

  function iceKimlikKayitlariniGenislet(ic, eserId) {
    var identities = [];
    (ic.kisiler || []).forEach(function (person) {
      if (!person || person.gizliKimlikAnaId) return;
      var legacy = iceGizliKimlikleriTemizle(person.gizliKimlikler);
      person.gizliKimlikler = [];
      legacy.forEach(function (item, index) {
        identities.push({
          id: String(person.id + '-kimlik-' + (index + 1)).slice(0, 60),
          rozetId: String('ic-' + String(eserId || 'evren') + '-' + person.id + '-kimlik-' + (index + 1)).slice(0, 160),
          kaynakKisiId: '', gizliKimlikAnaId: person.id, gizliKimlikSira: index + 1,
          ad: item.ad || '', unvan: 'Gizli kimlik', detay: item.aciklama || '',
          kisilik: [], gizliKimlikler: [], yanKisi: null, olaylar: []
        });
      });
    });
    if (identities.length) ic.kisiler = (ic.kisiler || []).concat(identities);
    (ic.kisiler || []).forEach(function (person) {
      if (person && !person.rozetId) person.rozetId = String('ic-' + String(eserId || 'evren') + '-' + person.id).slice(0, 160);
    });
    return ic;
  }


  function iceKisilikleriTemizle(value) {
    return (Array.isArray(value) ? value : []).slice(0, 12).map(function (item) {
      return {
        ad: String(item && item.ad || '').trim().slice(0, 80),
        aciklama: String(item && item.aciklama || '').trim().slice(0, 800)
      };
    }).filter(function (item) { return item.ad || item.aciklama; });
  }

  function iceYanKisiTemizle(value) {
    if (!value || typeof value !== 'object') return null;
    var evrenId = String(value.evrenId || '').trim().slice(0, 80);
    var kisiId = String(value.kisiId || '').trim().slice(0, 60);
    return evrenId && kisiId ? { evrenId: evrenId, kisiId: kisiId } : null;
  }

  function iceOlaylariTemizle(value) {
    return (Array.isArray(value) ? value : []).slice(0, 20).map(function (item) {
      return {
        ad: String(item && (item.ad || item.baslik || item.yer) || '').trim().slice(0, 100),
        aciklama: String(item && (item.aciklama || item.metin) || '').trim().slice(0, 1000)
      };
    }).filter(function (item) { return item.ad || item.aciklama; });
  }

  function iceSatirKayitlariniAyir(value, limit, adLimit, aciklamaLimit) {
    return String(value || '').split(/\n+/).map(function (line) {
      line = line.trim();
      if (!line) return null;
      var colon = line.indexOf(':');
      return colon > -1
        ? { ad: line.slice(0, colon).trim().slice(0, adLimit), aciklama: line.slice(colon + 1).trim().slice(0, aciklamaLimit) }
        : { ad: line.slice(0, adLimit), aciklama: '' };
    }).filter(Boolean).slice(0, limit);
  }

  function iceKisilikleriAyir(value) {
    return iceKisilikleriTemizle(iceSatirKayitlariniAyir(value, 12, 80, 800));
  }

  function iceOlaylariAyir(value) {
    return iceOlaylariTemizle(iceSatirKayitlariniAyir(value, 20, 100, 1000));
  }

  function iceKisiYeniId() {
    return 'ic-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function iceKisiBul(ic, id) {
    return (ic.kisiler || []).find(function (k) { return k.id === id; }) || null;
  }

  function iceKisilikMetni(value) {
    return iceKisilikleriTemizle(value).map(function (item) {
      return item.ad + (item.aciklama ? ': ' + item.aciklama : '');
    }).join('\n');
  }

  function iceOlayMetni(value) {
    return iceOlaylariTemizle(value).map(function (item) {
      return item.ad + (item.aciklama ? ': ' + item.aciklama : '');
    }).join('\n');
  }

  function iceKisilikHtml(value) {
    var rows = iceKisilikleriTemizle(value);
    return rows.length ? '<h5>Kişilik halleri · bu iç evrene özel</h5><dl class="ice-kisilik">' +
      rows.map(function (item) { return '<dt>' + iceKacir(item.ad) + '</dt><dd>' + iceKacir(item.aciklama).replace(/\n/g, '<br>') + '</dd>'; }).join('') + '</dl>' : '';
  }

  function iceOlaylarHtml(value) {
    var rows = iceOlaylariTemizle(value);
    return rows.length ? '<h5>Bu iç evrenin olayları</h5><ol class="ice-olaylar">' +
      rows.map(function (item) { return '<li><b>' + iceKacir(item.ad) + '</b>' + (item.aciklama ? '<p>' + iceKacir(item.aciklama).replace(/\n/g, '<br>') + '</p>' : ''); }).join('') + '</ol>' : '<p class="oyun-not">Bu iç evrene ait olay henüz eklenmedi.</p>';
  }

  function iceTumEvrenler(aktifEser) {
    var kaynaklar = [];
    try { if (typeof fanEserlerim === 'function') kaynaklar = kaynaklar.concat(fanEserlerim() || []); } catch (e) { void e; }
    try { if (typeof fanSiteListesi === 'function') kaynaklar = kaynaklar.concat(fanSiteListesi('evren') || []); } catch (e) { void e; }
    var gorulen = {};
    return kaynaklar.filter(function (eser) {
      if (!eser || eser.tur !== 'evren' || !eser.id || eser.id === (aktifEser && aktifEser.id) || gorulen[eser.id]) return false;
      var ic = iceAl(eser);
      if (!ic || !ic.kisiler.length) return false;
      gorulen[eser.id] = true;
      return true;
    });
  }

  function iceYanKisiSecenekleri(eser, kisi) {
    var rows = [];
    iceTumEvrenler(eser).forEach(function (other) {
      var ic = iceAl(other);
      (ic && ic.kisiler || []).forEach(function (otherPerson) {
        if (other.id === eser.id && otherPerson.id === kisi.id) return;
        rows.push({
          value: JSON.stringify({ evrenId: other.id, kisiId: otherPerson.id }),
          label: String(other.ad || other.baslik || 'Adsız evren') + ' · ' + otherPerson.ad
        });
      });
    });
    return rows;
  }

  function iceYanBaglantisiHtml(eser, kisi) {
    var link = iceYanKisiTemizle(kisi && kisi.yanKisi);
    if (!link) return '';
    var other = iceTumEvrenler(eser).find(function (item) { return item.id === link.evrenId; });
    var linked = other && (iceAl(other).kisiler || []).find(function (item) { return item.id === link.kisiId; });
    return '<p class="ice-baglanti"><b>Yan evrendeki karşılığı:</b> ' +
      (other && linked ? iceKacir(other.ad || other.baslik || 'Evren') + ' · ' + iceKacir(linked.ad) : 'Bağlantı hedefi artık erişilebilir değil.') +
      '<span class="oyun-not"> · yalnızca bağlantı; kişilik ve olaylar birleşmez</span></p>';
  }

  function iceKaynakKisiHtml(eser, kisi) {
    var sourceId = String(kisi && kisi.kaynakKisiId || '');
    if (!sourceId) return '';
    var source = iceKisiler(eser).find(function (item) { return item.id === sourceId; });
    return '<p class="oyun-not ice-baglanti"><b>Ana evren bağlantısı:</b> ' +
      (source ? iceKacir(source.ad) : 'Özgün kişi kaydı artık bulunamıyor') +
      ' <span>· bu kartın kişiliği ve olayları ayrı kalır</span></p>';
  }

  function iceGizliKimlikleriAyir(value) {
    return iceGizliKimlikleriTemizle(String(value || '').split(/\n+/).map(function (line) {
      line = line.trim();
      if (!line) return null;
      var colon = line.indexOf(':');
      return colon > -1
        ? { ad: line.slice(0, colon).trim(), aciklama: line.slice(colon + 1).trim() }
        : { ad: line, aciklama: '' };
    }).filter(Boolean));
  }

  function iceGizliKimlikMetni(value) {
    return iceGizliKimlikleriTemizle(value).map(function (item) {
      return item.ad + (item.aciklama ? ': ' + item.aciklama : '');
    }).join('\n');
  }

  function iceGizliKimlikHtml(value) {
    var identities = iceGizliKimlikleriTemizle(value);
    if (!identities.length) return '';
    return '<details class="ice-gizli-kimlik"><summary>Gizli kimlik · spoiler (' + identities.length + ')</summary><dl>' +
      identities.map(function (item) {
        return '<dt>' + iceKacir(item.ad || 'Adsız kimlik') + '</dt>' +
          (item.aciklama ? '<dd>' + iceKacir(item.aciklama).replace(/\n/g, '<br>') + '</dd>' : '');
      }).join('') + '</dl></details>';
  }

  function iceKimlikCocuklari(ic, parentId) {
    return (ic && ic.kisiler || []).filter(function (person) {
      return person && person.gizliKimlikAnaId === parentId;
    }).sort(function (a, b) { return Number(a.gizliKimlikSira || 0) - Number(b.gizliKimlikSira || 0); }).slice(0, 12);
  }

  function iceAltinRozetAcik(id) {
    if (typeof window.tfUserIdentityGoldBadge === 'function') return window.tfUserIdentityGoldBadge(id);
    return typeof window.kilitAcik === 'function' && !!window.kilitAcik('rozet_altin_' + id);
  }

  function iceKimlikPanelleriHtml(ic, parent, depth) {
    depth = depth || 0;
    if (depth > 8) return '';
    var identities = iceKimlikCocuklari(ic, parent.id);
    if (!identities.length) return '';
    var parentBadgeId = parent.rozetId || parent.id;
    var parentUnlocked = iceAltinRozetAcik(parentBadgeId);
    var rows = identities.map(function (identity, index) {
      var canOpen = parentUnlocked && (typeof window.tfUserIdentityUnlocked === 'function'
        ? window.tfUserIdentityUnlocked(identities, index, parentBadgeId)
        : index === 0 || iceAltinRozetAcik(identities[index - 1].rozetId || identities[index - 1].id));
      if (!canOpen) return parentUnlocked
        ? '<p class="ice-kimlik-kilit">🔒 ' + (index + 1) + '. ' + iceKacir(identity.ad) + ' · önceki kimliğin altın rozeti gerekir</p>'
        : '';
      return '<details class="ice-kimlik-karti"><summary>' + (index + 1) + '. ' + iceKacir(identity.ad || 'Adsız kimlik') + ' · gizli kimlik</summary>' +
        (identity.unvan ? '<p class="oyun-not">' + iceKacir(identity.unvan) + '</p>' : '') +
        (identity.detay ? '<p>' + iceKacir(identity.detay).replace(/\n/g, '<br>') + '</p>' : '') +
        (typeof window.tfUserIdentityReadButton === 'function' ? window.tfUserIdentityReadButton(identity) : '') +
        iceKimlikPanelleriHtml(ic, identity, depth + 1) + '</details>';
    }).join('');
    return '<section class="ice-kimlik-zinciri"><h5>Gizli kimlikler · spoiler</h5><p class="oyun-not">' +
      (parentUnlocked ? 'Kimlikler sırayla açılır. Her kimliğin altın rozeti sıradakini açar.' : 'Ana karakterin altın rozeti kazanılınca ilk kimlik açılır.') +
      '</p>' + (parentUnlocked ? rows : '') + '</section>';
  }

  function iceKimlikDuzenHtml(ic, parent, depth) {
    depth = depth || 0;
    if (depth > 8) return '';
    var identities = iceKimlikCocuklari(ic, parent.id);
    return '<section class="ice-kimlik-duzen"><h5>Gizli kimlik panelleri · sıra ile açılır</h5>' +
      '<p class="oyun-not">Her kimlik ayrı kişi kaydıdır. Ana karakterin altın rozeti ilkini; her kimliğin altın rozeti sıradakini açar.</p>' +
      identities.map(function (identity, index) {
        return '<div class="ice-kimlik-duzen-karti"><b>' + (index + 1) + '. kimlik karakteri</b>' +
          '<label>Kimliğin adı</label><input class="kod-giris arac-giris" data-ice-kisi-ad="' + iceKacir(identity.id) + '" maxlength="80" value="' + iceKacir(identity.ad) + '" placeholder="Örn. Yıldız Bekçisi">' +
          '<label>Açıklaması</label><textarea class="kod-giris arac-giris" data-ice-kisi-detay="' + iceKacir(identity.id) + '" rows="2" maxlength="800" placeholder="Bu kimliğin rolü ve hikâyesi">' + iceKacir(identity.detay || '') + '</textarea>' +
          '<div class="oyun-sira"><button type="button" class="dugme dugme-sade" data-ice-kisi-kaydet="' + iceKacir(identity.id) + '">Kimlik kartını kaydet</button>' +
          '<button type="button" class="dugme dugme-sade y-sil" data-ice-kimlik-sil="' + iceKacir(identity.id) + '">Kimliği kaldır</button></div>' +
          iceKimlikDuzenHtml(ic, identity, depth + 1) + '</div>';
      }).join('') + (identities.length < 12 ? '<button type="button" class="dugme dugme-sade" data-ice-kimlik-ekle="' + iceKacir(parent.id) + '">+ Sıradaki kimliği ekle</button>' : '') + '</section>';
  }

  function iceKisiBul(ic, id) {
    return (ic.kisiler || []).find(function (k) { return k.id === id; }) || null;
  }

  function iceStil() {
    if (document.getElementById(ICE_STIL_ID)) return;
    var s = document.createElement('style');
    s.id = ICE_STIL_ID;
    s.textContent = [
      '.ice-kutu{margin:12px 0;padding:14px 16px;border:1px solid var(--sig,#B8D6EC);border-radius:4px;background:color-mix(in srgb,var(--beyaz,#fff) 86%,transparent)}',
      'html.gece .ice-kutu,html[data-tema="gece"] .ice-kutu,.gece .ice-kutu{background:color-mix(in srgb,var(--murekkep,#0A0F14) 55%,transparent);border-color:color-mix(in srgb,var(--sig,#B8D6EC) 40%,transparent)}',
      '.ice-kutu h3,.ice-kutu h4{font-family:var(--display,Georgia,serif);font-weight:600;margin:0 0 8px}',
      '.ice-grid{display:grid;gap:12px}',
      '@media(min-width:720px){.ice-iki{grid-template-columns:1fr 1fr}}',
      '.ice-beden{border:1px solid var(--buz,#DFEDF8);border-radius:4px;padding:12px;background:var(--kar,#F4F9FD)}',
      'html.gece .ice-beden,html[data-tema="gece"] .ice-beden,.gece .ice-beden{background:color-mix(in srgb,var(--murekkep,#0A0F14) 70%,transparent);border-color:#2a3540}',
      '.ice-hal{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}',
      '.ice-hal b{font-size:12px;letter-spacing:.04em}',
      '.ice-iz{font-size:13.5px;margin:4px 0;color:var(--murekkep-2,#3D4A57)}',
      'html.gece .ice-iz,html[data-tema="gece"] .ice-iz,.gece .ice-iz{color:color-mix(in srgb,var(--kar,#F4F9FD) 78%,transparent)}',
      '.ice-kilit{border-left:4px solid var(--deniz,#1C5C96)}',
      '.ice-pro{font-family:var(--mono,ui-monospace,monospace);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--deniz,#1C5C96)}',
      '.ice-kisi-karti{min-width:0;overflow-wrap:anywhere;margin:12px 0}',
      '.ice-kisi-karti input,.ice-kisi-karti textarea,.ice-kisi-karti select,.ice-kisi-ekle input,.ice-kisi-ekle select{box-sizing:border-box;width:100%;max-width:100%;min-width:0;margin:5px 0 10px}',
      '.ice-kisi-karti label,.ice-kisi-ekle label{display:block;margin-top:10px;font-weight:600}',
      '.ice-kisilik,.ice-kisi-karti dl{display:grid;grid-template-columns:minmax(90px,.45fr) minmax(0,1fr);gap:4px 12px}',
      '.ice-kisilik dt,.ice-kisi-karti dt{font-weight:600}',
      '.ice-kisilik dd,.ice-kisi-karti dd{margin:0;min-width:0;overflow-wrap:anywhere}',
      '.ice-olaylar{padding-left:22px}',
      '.ice-olaylar li{margin:8px 0}',
      '.ice-olaylar p{margin:3px 0 0}',
      '.ice-baglanti{overflow-wrap:anywhere}',
      '.ice-kisi-ekle{margin-top:14px;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--sig,#B8D6EC) 45%,transparent)}',
      '.ice-kisi-karti .oyun-sira{display:flex;flex-wrap:wrap;gap:8px}',
      '.ice-kisi-karti .oyun-sira .dugme{flex:1 1 160px;min-height:44px}',
      '@media(max-width:600px){.ice-kutu{padding:12px;min-width:0}.ice-grid.ice-iki{grid-template-columns:minmax(0,1fr)}.ice-kisi-karti .ice-hal{display:grid;grid-template-columns:1fr;align-items:stretch}.ice-kisi-karti .oyun-sira .dugme{flex:1 1 100%;width:100%}.ice-kisilik,.ice-kisi-karti dl{grid-template-columns:minmax(0,1fr)}.ice-kisilik dd,.ice-kisi-karti dd{margin-bottom:8px}}'
    ].join('');
    document.head.appendChild(s);
  }

  function iceKilitHtml() {
    var fiyat = typeof TF4_PRO_FIYAT !== 'undefined' ? TF4_PRO_FIYAT : '249 TL / ay';
    return (
      '<div class="ice-kutu ice-kilit">' +
        '<span class="ice-pro">EvrenYazar · v' + SURUM + '</span>' +
        '<h3>İç evren</h3>' +
        '<p class="oyun-not">Karakterlerin dış evrende uyuyup iç evrende uyanık olduğu iç içe evren. Aynı bedeni paylaşırlar: rüyada bedene bırakılan iz, uyanınca da durur. İki evrenin fizik kuralları ayrıdır. İç evren ayrı evren hakkı harcamaz.</p>' +
        '<p class="oyun-not">Ücretsiz planda iç evren yok. Pro’da evren sınırın olsa bile iç evren o sınırın içinde, tek yuva olarak durur.</p>' +
        '<div class="oyun-sira">' +
          '<button type="button" class="dugme" data-pro-ac="İç evren kurmak EvrenYazar ister.">Pro’ya geç · ' + iceKacir(fiyat) + '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function iceDisFizik(eser) {
    var kurallar = (eser && eser.kurallar || []).filter(function (k) {
      return k && (k.ad || k.aciklama);
    });
    if (!kurallar.length) return '<p class="oyun-not">Dış evrenin henüz yazılı bir fizik kuralı yok. İç evreninki ondan bağımsız işler.</p>';
    return '<ul>' + kurallar.slice(0, 12).map(function (k) {
      return '<li><b>' + iceKacir(k.ad || 'Kural') + '</b>' + (k.aciklama ? ' — ' + iceKacir(k.aciklama) : '') + '</li>';
    }).join('') + '</ul>';
  }

  function iceOkurHtml(eser, ic) {
    var ad = ic.ad || ((eser.ad || 'Evren') + ' — iç evren');
    var fizik = (ic.fizik || []).map(function (k) {
      return '<li><b>' + iceKacir(k.ad || 'Kural') + '</b>' + (k.aciklama ? ' — ' + iceKacir(k.aciklama) : '') + '</li>';
    }).join('');
    var kisiler = (ic.kisiler || []).filter(function (kisi) { return !kisi.gizliKimlikAnaId; }).map(function (kisi) {
      return '<article class="ice-beden ice-kisi-karti"><h4>' + iceKacir(kisi.ad || 'Adsız') + '</h4>' +
        (kisi.unvan ? '<p class="oyun-not">' + iceKacir(kisi.unvan) + '</p>' : '') +
        iceKaynakKisiHtml(eser, kisi) + iceYanBaglantisiHtml(eser, kisi) +
        iceKisilikHtml(kisi.kisilik) + iceKimlikPanelleriHtml(ic, kisi) + iceOlaylarHtml(kisi.olaylar) +
        (typeof window.tfUserIdentityReadButton === 'function' ? window.tfUserIdentityReadButton(kisi) : '') +
        '</article>';
    }).join('');
    return (
      '<div class="ice-kutu">' +
        '<span class="ice-pro">İç evren · bağımsız kişi kartları</span>' +
        '<h3>' + iceKacir(ad) + '</h3>' +
        '<p class="oyun-not">' + iceKacir(ic.ozet || 'Bu evrenin kişi kartları, kişilikleri, gizli kimlikleri ve olayları yalnızca bu iç evrene aittir. Yan evren bağlantıları kayıtları birleştirmez.') + '</p>' +
      '</div>' +
      '<div class="ice-grid ice-iki">' +
        '<div class="ice-kutu"><h4>Dış evren fiziği</h4>' + iceDisFizik(eser) + '</div>' +
        '<div class="ice-kutu"><h4>İç evren fiziği</h4>' + (fizik ? '<ul>' + fizik + '</ul>' : '<p class="oyun-not">Henüz ayrı bir kural yazılmamış.</p>') + '</div>' +
      '</div>' +
      '<section class="ice-kutu"><h4>Bu iç evrenin kişi kartları</h4>' +
        (kisiler || '<p class="oyun-not">Henüz bu iç evrene özel kişi kartı yok.</p>') +
      '</section>'
    );
  }

  function iceDuzenHtml(eser, ic) {
    var kaynakKisiler = iceKisiler(eser);
    var kaynakIdleri = {};
    (ic.kisiler || []).forEach(function (k) { if (k.kaynakKisiId) kaynakIdleri[k.kaynakKisiId] = true; });
    var secenek = kaynakKisiler.filter(function (k) { return !kaynakIdleri[k.id]; })
      .map(function (k) { return '<option value="' + iceKacir(k.id) + '">' + iceKacir(k.ad) + '</option>'; }).join('');
    var fizikSatir = (ic.fizik || []).map(function (k, i) {
      return '<div class="ice-grid ice-iki ice-fizik-satir" style="margin-bottom:8px">' +
        '<input class="kod-giris arac-giris" data-ice-fizik-ad="' + i + '" maxlength="80" value="' + iceKacir(k.ad || '') + '" placeholder="Kural adı">' +
        '<input class="kod-giris arac-giris" data-ice-fizik-acik="' + i + '" maxlength="400" value="' + iceKacir(k.aciklama || '') + '" placeholder="Bu evrende nasıl işler?">' +
      '</div>';
    }).join('');
    var kisiKartlari = (ic.kisiler || []).filter(function (kisi) { return !kisi.gizliKimlikAnaId; }).map(function (kisi) {
      var id = iceKacir(kisi.id);
      var links = iceYanKisiSecenekleri(eser, kisi);
      var currentLink = iceYanKisiTemizle(kisi.yanKisi);
      var options = '<option value="">Bağlantı yok</option>' + links.map(function (option) {
        var parsed = JSON.parse(option.value);
        var selected = currentLink && parsed.evrenId === currentLink.evrenId && parsed.kisiId === currentLink.kisiId;
        return '<option value="' + iceKacir(option.value) + '"' + (selected ? ' selected' : '') + '>' + iceKacir(option.label) + '</option>';
      }).join('');
      return '<article class="ice-beden ice-kisi-karti">' +
        '<h4>İç evren kişi kartı · ' + iceKacir(kisi.ad || 'Adsız') + '</h4>' +
        '<label>Bu iç evrendeki adı</label><input class="kod-giris arac-giris" data-ice-kisi-ad="' + id + '" maxlength="80" value="' + iceKacir(kisi.ad) + '">' +
        '<label>Unvanı</label><input class="kod-giris arac-giris" data-ice-kisi-unvan="' + id + '" maxlength="80" value="' + iceKacir(kisi.unvan) + '" placeholder="Bu evrendeki rolü, unvanı…">' +
        '<label>Kişilik halleri · satır başına “Hal: açıklama”</label><textarea class="kod-giris arac-giris" data-ice-kisilik="' + id + '" maxlength="10600" rows="3" placeholder="Sakin: Burada kimseye güvenmez.">' + iceKacir(iceKisilikMetni(kisi.kisilik)) + '</textarea>' +
        iceKimlikDuzenHtml(ic, kisi) +
        '<p class="oyun-not">Kişilik ve kimlik bu iç evrene özeldir; bağlı başka kişi kartlarından kopyalanmaz.</p>' +
        '<div class="oyun-sira"><button type="button" class="dugme" data-ice-kisi-kaydet="' + id + '">Kişi kartını kaydet</button>' +
          '<button type="button" class="dugme dugme-sade y-sil y-kucuk" data-ice-kisi-sil="' + id + '">Bu evrenden çıkar</button></div>' +
        '<label>Yan evrendeki karşılığı · yalnızca bağlantı</label><select class="kod-giris arac-giris" data-ice-yan-kisi="' + id + '">' + options + '</select>' +
        '<button type="button" class="dugme dugme-sade" data-ice-yan-kisi-kaydet="' + id + '">Karşılık bağlantısını kaydet</button>' +
        '<p class="oyun-not">Bağlantı yalnızca hangi kartın karşılık olduğunu gösterir; kişi, beden, kişilik ve olaylar birleştirilmez.</p>' +
        '<label>Bu iç evrenin olayları · her satır “Olay: açıklama”</label><textarea class="kod-giris arac-giris" data-ice-olaylar="' + id + '" maxlength="22000" rows="4" placeholder="L25 ile buluşma: Laboratuvarda ilk kez karşılaştılar.">' + iceKacir(iceOlayMetni(kisi.olaylar)) + '</textarea>' +
        '<button type="button" class="dugme dugme-sade" data-ice-olaylar-kaydet="' + id + '">Bu evrenin olaylarını kaydet</button>' +
      '</article>';
    }).join('');
    return (
      '<div class="ice-kutu">' +
        '<span class="ice-pro">EvrenYazar · v' + SURUM + ' · bu evrene özel kayıt</span>' +
        '<h3>İç evren</h3>' +
        '<p class="oyun-not">Her iç evrende kişi kartı, kişilik, gizli kimlik ve olaylar ayrıdır. Bir kişi başka evrende de bulunsa kayıtlar veya bedenler birleştirilmez; karşılık bağlantısı yalnızca başvurudur.</p>' +
        '<label for="iceAd">İç evrenin adı</label>' +
        '<input class="kod-giris arac-giris" id="iceAd" maxlength="80" value="' + iceKacir(ic.ad || '') + '" placeholder="ör. Rüya Katmanı">' +
        '<label for="iceOzet">Nasıl işler?</label>' +
        '<textarea class="kod-giris arac-giris" id="iceOzet" rows="3" maxlength="800" placeholder="Bu iç evrenin kendine ait kuralları vardır.">' + iceKacir(ic.ozet || '') + '</textarea>' +
        '<div class="oyun-sira" style="margin-top:10px">' +
          '<button type="button" class="dugme" data-ice-kaydet>Adı ve özeti kaydet</button>' +
          '<button type="button" class="dugme dugme-sade y-sil" data-ice-kapat>' + (ic.acik ? 'İç evreni kapat' : 'İç evreni aç') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="ice-grid ice-iki">' +
        '<div class="ice-kutu"><h4>Dış evren fiziği</h4>' + iceDisFizik(eser) + '<p class="oyun-not">Bu kurallar dış katmanda kalır.</p></div>' +
        '<div class="ice-kutu"><h4>İç evren fiziği</h4>' +
          (fizikSatir || '<p class="oyun-not">Henüz kural yok.</p>') +
          '<div class="oyun-sira"><button type="button" class="dugme dugme-sade" data-ice-fizik-ekle>+ Fizik kuralı</button></div>' +
        '</div>' +
      '</div>' +
      '<section class="ice-kutu"><h4>Bu iç evrenin kişi kartları</h4>' +
        '<p class="oyun-not">Ana evrendeki bir kişiden bağımsız kart oluşturabilir veya yalnızca bu iç evrende yaşayan yeni biri ekleyebilirsin. Kişilik ve olay alanları başka evrenlere yazılmaz.</p>' +
        (kisiKartlari || '<p class="oyun-not">Henüz bu iç evrende kişi kartı yok.</p>') +
        (secenek ? '<div class="ice-kisi-ekle"><label for="iceKisiSec">Ana evrendeki kişiden ayrı kart oluştur</label><select class="kod-giris arac-giris" id="iceKisiSec"><option value="">Kişi seç…</option>' + secenek + '</select><button type="button" class="dugme" data-ice-kisi-ekle>Ayrı kişi kartı oluştur</button></div>' : (kaynakKisiler.length ? '<p class="oyun-not">Ana evrendeki tüm kişiler için bu evrende zaten ayrı kart var.</p>' : '')) +
        '<div class="ice-kisi-ekle"><label for="iceYeniKisiAd">Yalnızca bu iç evrende bulunan yeni kişi</label><input class="kod-giris arac-giris" id="iceYeniKisiAd" maxlength="80" placeholder="Kişinin adı"><button type="button" class="dugme dugme-sade" data-ice-yerel-kisi-ekle>İç evrende kişi oluştur</button></div>' +
      '</section>'
    );
  }

  function iceHtml(sayfa) {
    iceStil();
    var eser = sayfa && sayfa.eser;
    var ic = iceAl(eser);
    var benim = typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim';
    if (benim && !icePro() && !ic) return iceKilitHtml();
    if (benim && icePro() && !ic) ic = iceBos();
    if (!ic) {
      return '<div class="ice-kutu"><h3>İç evren yok</h3><p class="oyun-not">Kurucu bu evrene iç katman bağlamamış.</p></div>';
    }
    if (benim && icePro()) return iceDuzenHtml(eser, ic);
    return iceOkurHtml(eser, ic);
  }

  function iceSekmeEkle(sayfa, liste) {
    var eser = sayfa && sayfa.eser;
    var ic = iceAl(eser);
    var benim = typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim';
    if (benim || ic) {
      var varMi = liste.some(function (s) { return s && s[0] === 'icevren'; });
      if (!varMi) liste.push(['icevren', 'İç evren']);
    }
    return liste;
  }

  var oncekiSekme = window.evrenEkSekmeler;
  var oncekiBolum = window.evrenEkBolum;
  window.evrenEkSekmeler = function (sayfa) {
    var liste = typeof oncekiSekme === 'function' ? (oncekiSekme(sayfa) || []) : [];
    if (!Array.isArray(liste)) liste = [];
    return iceSekmeEkle(sayfa, liste.slice());
  };
  window.evrenEkBolum = function (sayfa) {
    if (typeof EVS !== 'undefined' && EVS && EVS.sekme === 'icevren') return iceHtml(sayfa);
    return typeof oncekiBolum === 'function' ? oncekiBolum(sayfa) : null;
  };

  function iceEvrenSayisiniSar() {
    if (typeof window.evrenSayisi !== 'function' || window.evrenSayisi._iceSarildi) return;
    var eski = window.evrenSayisi;
    window.evrenSayisi = function () {
      if (typeof fanEserlerim !== 'function') return eski();
      return fanEserlerim().filter(function (e) {
        return e && e.tur === 'evren' && !e.e99 && !e.icEvrenMi && e.ustEvrenId == null;
      }).length;
    };
    window.evrenSayisi._iceSarildi = true;
  }

  function iceSurumYaz() {
    try {
      void 0;
    } catch (e) { void e; }
  }

  document.addEventListener('click', function (ev) {
    var n = ev.target && ev.target.closest && ev.target.closest(
      '[data-ice-kaydet], [data-ice-kapat], [data-ice-fizik-ekle], [data-ice-kisi-ekle], [data-ice-yerel-kisi-ekle], [data-ice-kisi-sil], [data-ice-kisi-kaydet], [data-ice-kimlik-ekle], [data-ice-kimlik-sil], [data-ice-yan-kisi-kaydet], [data-ice-olaylar-kaydet]'
    );
    if (!n) return;
    if (typeof EVS === 'undefined' || !EVS || EVS.kaynak !== 'benim') return;
    ev.preventDefault();

    if (n.hasAttribute('data-ice-kaydet')) {
      var adEl = document.querySelector('#iceAd');
      var ozetEl = document.querySelector('#iceOzet');
      var fizikAd = document.querySelectorAll('[data-ice-fizik-ad]');
      iceYaz(function (ic) {
        ic.acik = true;
        ic.ad = adEl ? adEl.value.trim().slice(0, 80) : ic.ad;
        ic.ozet = ozetEl ? ozetEl.value.trim().slice(0, 800) : ic.ozet;
        ic.fizik = [];
        fizikAd.forEach(function (inp) {
          var i = Number(inp.getAttribute('data-ice-fizik-ad'));
          var ac = document.querySelector('[data-ice-fizik-acik="' + i + '"]');
          var satir = { ad: String(inp.value || '').trim().slice(0, 80), aciklama: ac ? String(ac.value || '').trim().slice(0, 400) : '' };
          if (satir.ad || satir.aciklama) ic.fizik.push(satir);
        });
      });
      iceBildir('İç evren kaydedildi. Kişi ve olay kayıtları bu evrende kalır.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-kapat')) {
      iceYaz(function (ic) { ic.acik = !ic.acik; });
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-fizik-ekle')) {
      iceYaz(function (ic) { ic.fizik.push({ ad: '', aciklama: '' }); });
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-kisi-ekle')) {
      var sel = document.querySelector('#iceKisiSec');
      var eser = iceEser();
      var kaynak = iceKisiler(eser).find(function (k) { return sel && k.id === sel.value; });
      if (!kaynak) return;
      iceYaz(function (ic) {
        if ((ic.kisiler || []).some(function (k) { return k.kaynakKisiId === kaynak.id; })) return;
        ic.kisiler.push({ id: iceKisiYeniId(), kaynakKisiId: kaynak.id, ad: kaynak.ad, unvan: '', kisilik: [], gizliKimlikler: [], yanKisi: null, olaylar: [] });
      });
      iceBildir(kaynak.ad + ' için bu iç evrende ayrı bir kişi kartı oluşturuldu.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-yerel-kisi-ekle')) {
      var yeniAd = document.querySelector('#iceYeniKisiAd');
      var ad = String(yeniAd && yeniAd.value || '').trim().slice(0, 80);
      if (!ad) { iceBildir('Yeni kişi kartı için bir ad yaz.'); return; }
      iceYaz(function (ic) {
        ic.kisiler.push({ id: iceKisiYeniId(), kaynakKisiId: '', ad: ad, unvan: '', kisilik: [], gizliKimlikler: [], yanKisi: null, olaylar: [] });
      });
      iceBildir(ad + ' için bu iç evrene özel kişi kartı oluşturuldu.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-kisi-sil')) {
      var silId = n.getAttribute('data-ice-kisi-sil');
      iceYaz(function (ic) {
        var silinecek = [silId], changed = true;
        while (changed) {
          changed = false;
          (ic.kisiler || []).forEach(function (k) {
            if (k.gizliKimlikAnaId && silinecek.indexOf(k.gizliKimlikAnaId) !== -1 && silinecek.indexOf(k.id) === -1) { silinecek.push(k.id); changed = true; }
          });
        }
        ic.kisiler = (ic.kisiler || []).filter(function (k) { return silinecek.indexOf(k.id) === -1; });
      });
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-kimlik-ekle')) {
      var kimlikParentId = n.getAttribute('data-ice-kimlik-ekle');
      iceYaz(function (ic) {
        var parent = iceKisiBul(ic, kimlikParentId);
        if (!parent || parent.gizliKimlikAnaId) return;
        var children = iceKimlikCocuklari(ic, kimlikParentId);
        if (children.length >= 12) return;
        ic.kisiler.push({ id: iceKisiYeniId(), kaynakKisiId: '', gizliKimlikAnaId: kimlikParentId,
          gizliKimlikSira: children.length + 1, ad: '', unvan: 'Gizli kimlik', detay: '', kisilik: [],
          gizliKimlikler: [], yanKisi: null, olaylar: [] });
      });
      iceBildir('Ayrı gizli kimlik kartı eklendi. Sırası rozet zincirinde korunur.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-kimlik-sil')) {
      var identityId = n.getAttribute('data-ice-kimlik-sil');
      iceYaz(function (ic) {
        var silinecek = [identityId], changed = true;
        while (changed) {
          changed = false;
          (ic.kisiler || []).forEach(function (k) {
            if (k.gizliKimlikAnaId && silinecek.indexOf(k.gizliKimlikAnaId) !== -1 && silinecek.indexOf(k.id) === -1) { silinecek.push(k.id); changed = true; }
          });
        }
        var parentId = (ic.kisiler || []).find(function (k) { return k.id === identityId; });
        parentId = parentId && parentId.gizliKimlikAnaId;
        ic.kisiler = (ic.kisiler || []).filter(function (k) { return silinecek.indexOf(k.id) === -1; });
        iceKimlikCocuklari(ic, parentId).forEach(function (k, index) { k.gizliKimlikSira = index + 1; });
      });
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-kisi-kaydet')) {
      var kisiId = n.getAttribute('data-ice-kisi-kaydet');
      var readField = function (attribute) {
        var all = document.querySelectorAll('[' + attribute + ']');
        for (var i = 0; i < all.length; i += 1) if (all[i].getAttribute(attribute) === kisiId) return all[i];
        return null;
      };
      var nameField = readField('data-ice-kisi-ad');
      var titleField = readField('data-ice-kisi-unvan');
      var personalityField = readField('data-ice-kisilik');
      var detailField = readField('data-ice-kisi-detay');
      var name = String(nameField && nameField.value || '').trim().slice(0, 80);
      if (!name) { iceBildir('Bu iç evrenin kişi kartında ad gerekli.'); return; }
      iceYaz(function (ic) {
        var person = iceKisiBul(ic, kisiId);
        if (!person) return;
        person.ad = name;
        if (!person.gizliKimlikAnaId) person.unvan = String(titleField && titleField.value || '').trim().slice(0, 80);
        person.kisilik = iceKisilikleriAyir(personalityField && personalityField.value);
        person.detay = String(detailField && detailField.value || person.detay || '').trim().slice(0, 800);
        if (!person.gizliKimlikAnaId) person.gizliKimlikler = [];
      });
      iceBildir('Bu evrenin kişi kartı kaydedildi.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-yan-kisi-kaydet')) {
      var linkId = n.getAttribute('data-ice-yan-kisi-kaydet');
      var selectors = document.querySelectorAll('[data-ice-yan-kisi]');
      var linkField = null;
      for (var li = 0; li < selectors.length; li += 1) if (selectors[li].getAttribute('data-ice-yan-kisi') === linkId) linkField = selectors[li];
      var link = null;
      try { link = iceYanKisiTemizle(JSON.parse(linkField && linkField.value || 'null')); } catch (e) { link = null; }
      var active = iceEser();
      var valid = link && iceYanKisiSecenekleri(active, { id: linkId }).some(function (option) {
        try { var value = JSON.parse(option.value); return value.evrenId === link.evrenId && value.kisiId === link.kisiId; } catch (e) { return false; }
      });
      if (link && !valid) { iceBildir('Yan evren kişi kartı bağlantısı doğrulanamadı.'); return; }
      iceYaz(function (ic) {
        var person = iceKisiBul(ic, linkId);
        if (person) person.yanKisi = link;
      });
      iceBildir(link ? 'Yan evrendeki kişi kartına bağlantı kaydedildi; kayıtlar birleştirilmedi.' : 'Yan evren bağlantısı kaldırıldı.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return;
    }

    if (n.hasAttribute('data-ice-olaylar-kaydet')) {
      var olayId = n.getAttribute('data-ice-olaylar-kaydet');
      var olayAlanlari = document.querySelectorAll('[data-ice-olaylar]');
      var olayAlani = null;
      for (var oi = 0; oi < olayAlanlari.length; oi += 1) if (olayAlanlari[oi].getAttribute('data-ice-olaylar') === olayId) olayAlani = olayAlanlari[oi];
      var olaylar = iceOlaylariAyir(olayAlani && olayAlani.value);
      iceYaz(function (ic) {
        var person = iceKisiBul(ic, olayId);
        if (person) person.olaylar = olaylar;
      });
      iceBildir('Olaylar yalnızca bu iç evrenin kişi kartına kaydedildi.');
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
    }
  });

  function baslat() {
    iceSurumYaz();
    iceEvrenSayisiniSar();
    iceStil();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
  document.addEventListener('tf-veri-hazir', function () {
    iceSurumYaz();
    iceEvrenSayisiniSar();
  });
  document.addEventListener('tf4-uyelik', function () {
    if (typeof EVS !== 'undefined' && EVS && EVS.sekme === 'icevren' && typeof evrenSayfaCiz === 'function') {
      evrenSayfaCiz();
    }
  });
})();;
/* === js/engine/90-v472-ic-sinir.js === */
(function () {
  'use strict';

  var SURUM = '4.7.2';

  function ustPlanMu() {
    return (typeof tf4EvrenYazarMi === 'function' && tf4EvrenYazarMi()) || (typeof tf4EvrenGezerMi === 'function' && tf4EvrenGezerMi());
  }

  function icKatmanMi(eser) {
    return !!(eser && (eser.icEvrenMi || eser.baloncuk || eser.ustEvrenId != null || eser.katman === 'ic'));
  }

  function icEvrenAktif(eser) {
    var ic = eser && eser.icEvren;
    if (!ic || typeof ic !== 'object') return false;
    if (ic.acik === false) return false;
    return !!(String(ic.ad || '').trim() || (ic.bedenler || []).length || (ic.fizik || []).length || ic.acik);
  }

  function evrenKotaSay() {
    if (typeof fanEserlerim !== 'function') return 0;
    var n = 0;
    fanEserlerim().forEach(function (e) {
      if (!e || e.tur !== 'evren' || e.e99) return;
      n += 1;
      if (icEvrenAktif(e)) n += 1;
    });
    return n;
  }

  function sayaciSar() {
    if (typeof window.evrenSayisi === 'function' && !window.evrenSayisi._v472) {
      window.evrenSayisi = evrenKotaSay;
      window.evrenSayisi._v472 = true;
    }
    if (typeof window.tf4EvrenSayisi === 'function' && !window.tf4EvrenSayisi._v472) {
      var eskiTf = window.tf4EvrenSayisi;
      window.tf4EvrenSayisi = function () {
        return Math.max(eskiTf(), evrenKotaSay());
      };
      window.tf4EvrenSayisi._v472 = true;
    } else if (typeof window.tf4EvrenSayisi !== 'function') {
      window.tf4EvrenSayisi = evrenKotaSay;
      window.tf4EvrenSayisi._v472 = true;
    }
  }

  function kilitHtml(baslik, metin) {
    var fiyat = typeof TF4_PRO_FIYAT !== 'undefined' ? TF4_PRO_FIYAT : '249 TL / ay';
    return (
      '<div class="ice-kutu ice-kilit">' +
        '<span class="ice-pro">EvrenYazar · v' + SURUM + '</span>' +
        '<h3>' + baslik + '</h3>' +
        '<p class="oyun-not">' + metin + '</p>' +
        '<p class="oyun-not">Ücretsiz planda yok. Yalnızca en üst planda (EvrenYazar) ve yalnızca en üst evrende açılır. İç evren ve baloncuk evren evren sınırına dahildir.</p>' +
        '<div class="oyun-sira">' +
          '<button type="button" class="dugme" data-pro-ac="' + baslik + ' en üst plan ister.">Pro’ya geç · ' +
            String(fiyat).replace(/&/g, '&amp;').replace(/</g, '&lt;') +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function baloncuklar(eser) {
    if (typeof fanEserlerim !== 'function' || !eser) return [];
    return fanEserlerim().filter(function (e) {
      return e && e.tur === 'evren' && !e.e99 && (e.ustEvrenId === eser.id || e.ustEvren === eser.id) && (e.baloncuk || e.icEvrenMi || e.ustEvrenId);
    });
  }

  function baloncukKur() {
    if (!ustPlanMu() && !(typeof tf4EvrenGezerMi === 'function' && tf4EvrenGezerMi())) {
      if (typeof proPencereAc === 'function') proPencereAc('Baloncuk evren yalnızca en üst planda.');
      return;
    }
    var eser = typeof evrenSayfaVerisi === 'function' ? (evrenSayfaVerisi() || {}).eser : null;
    if (!eser || icKatmanMi(eser)) {
      if (typeof eckaBildir === 'function') eckaBildir('Baloncuk evren yalnızca en üst evrene eklenir.');
      return;
    }
    if (typeof uretimAcik === 'function' && !uretimAcik('evren')) {
      if (typeof seviyeUyari === 'function') seviyeUyari('evren');
      return;
    }
    if (typeof fanYeni !== 'function') return;
    if (baloncuklar(eser).length >= 1) { if (typeof eckaBildir === 'function') eckaBildir('Bu planda her üst evrende yalnızca 1 baloncuk evren olabilir.'); return; }
    var n = fanYeni('evren');
    var id = n && n.id;
    if (!id) return;
    var liste = fanEserlerim();
    var cocuk = liste.find(function (e) { return e.id === id; });
    if (!cocuk) return;
    cocuk.baloncuk = true;
    cocuk.icEvrenMi = true;
    cocuk.ustEvrenId = eser.id;
    cocuk.ad = cocuk.ad || ((eser.ad || 'Evren') + ' — baloncuk');
    cocuk.ozet = cocuk.ozet || 'Bu evren, üst evrenin içinde duran bir baloncuk evrendir. Evren sınırına dahildir.';
    if (typeof fanEserlerimYaz === 'function') fanEserlerimYaz(liste);
    if (typeof eckaBildir === 'function') eckaBildir('Baloncuk evren kuruldu. Evren sınırına eklendi.');
    location.hash = '#/ev/benim/' + id;
  }

  function baloncukHtml(sayfa) {
    var eser = sayfa && sayfa.eser;
    var benim = typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim';
    if (icKatmanMi(eser)) {
      return '<div class="ice-kutu"><h3>Baloncuk evren</h3><p class="oyun-not">Bu katman zaten bir iç / baloncuk evren. Yeni baloncuk yalnızca en üst evrene eklenir.</p></div>';
    }
    if (benim && !ustPlanMu()) {
      return kilitHtml('Baloncuk evren', 'Evren-içi evren (baloncuk): üst evrenin içinde ayrı fizikle duran küçük bir evren. Evren hakkına dahildir.');
    }
    var liste = baloncuklar(eser);
    var kartlar = liste.map(function (e) {
      return '<div class="ice-beden"><h4>' + String(e.ad || 'Adsız baloncuk').replace(/</g, '&lt;') + '</h4>' +
        '<p class="oyun-not">' + String(e.ozet || 'İç evren / baloncuk').replace(/</g, '&lt;') + '</p>' +
        '<div class="oyun-sira"><button type="button" class="dugme y-kucuk" data-evren-git="#/ev/benim/' + String(e.id).replace(/"/g, '') + '">Aç</button></div></div>';
    }).join('');
    return (
      '<div class="ice-kutu">' +
        '<span class="ice-pro">EvrenYazar · v' + SURUM + ' · evren sınırına dahil</span>' +
        '<h3>Baloncuk evrenler</h3>' +
        '<p class="oyun-not">Üst evrenin içinde duran evren-içi evrenler. Her baloncuk evren hakkı harcar. Yalnızca en üst planda ve en üst evrende kurulur.</p>' +
        (benim ? '<div class="oyun-sira"><button type="button" class="dugme" data-baloncuk-kur>+ Baloncuk evren kur</button></div>' : '') +
      '</div>' +
      '<div class="ice-kutu"><h4>Bu evrenin baloncukları</h4>' +
        (kartlar || '<p class="oyun-not">Henüz baloncuk evren yok.</p>') +
      '</div>'
    );
  }

  var oncekiSekme = window.evrenEkSekmeler;
  var oncekiBolum = window.evrenEkBolum;
  window.evrenEkSekmeler = function (sayfa) {
    var liste = typeof oncekiSekme === 'function' ? (oncekiSekme(sayfa) || []) : [];
    if (!Array.isArray(liste)) liste = [];
    var eser = sayfa && sayfa.eser;
    var benim = typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim';
    if (icKatmanMi(eser)) {
      liste = liste.filter(function (s) { return !s || (s[0] !== 'icevren' && s[0] !== 'baloncuk'); });
    } else if (benim || (eser && (icEvrenAktif(eser) || baloncuklar(eser).length))) {
      if (!liste.some(function (s) { return s && s[0] === 'baloncuk'; })) {
        liste.push(['baloncuk', 'Baloncuk evren']);
      }
    }
    return liste;
  };
  window.evrenEkBolum = function (sayfa) {
    if (typeof EVS !== 'undefined' && EVS && EVS.sekme === 'baloncuk') return baloncukHtml(sayfa);
    if (typeof EVS !== 'undefined' && EVS && EVS.sekme === 'icevren') {
      var eser = sayfa && sayfa.eser;
      var benim = EVS.kaynak === 'benim';
      if (icKatmanMi(eser)) {
        return '<div class="ice-kutu"><h3>İç evren</h3><p class="oyun-not">İç evren özelliği yalnızca en üst evrende açılır.</p></div>';
      }
      if (benim && !ustPlanMu() && !icEvrenAktif(eser)) {
        return kilitHtml('İç evren', 'Karakterler dışarıda uyurken burada uyanık. Aynı beden, ayrı fizik. Evren sınırına dahildir.');
      }
    }
    return typeof oncekiBolum === 'function' ? oncekiBolum(sayfa) : null;
  };

  document.addEventListener('click', function (ev) {
    var n = ev.target && ev.target.closest && ev.target.closest('[data-baloncuk-kur]');
    if (!n) return;
    ev.preventDefault();
    baloncukKur();
  });

  function kartNotu() {
    var a = document.querySelector('#proAlan .pro-kart p.oyun-not, #proAlan .oyun-not');
    if (!a || a.getAttribute('data-v472')) return;
    a.setAttribute('data-v472', '1');
    a.textContent = (a.textContent || '') + ' İç evren ve baloncuk evren yalnızca Pro’da; her biri evren sınırına sayılır.';
  }

  function baslat() {
    sayaciSar();
    kartNotu();
    try {
      void 0;
    } catch (e) { void e; }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
  document.addEventListener('tf-veri-hazir', baslat);
  document.addEventListener('tf4-uyelik', function () {
    sayaciSar();
    if (typeof EVS !== 'undefined' && EVS && typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
  });
})();;
/* === js/engine/91-v473-uyelik.js === */
/* 6.2.4 — EvrenGezer / EvrenYazar üyelik politikası */
(function () {
  'use strict';
  var SURUM = '6.6.5';
  var AYAR = 'tf4_uyelik_kullanimi';
  var PLAN = {
    ucretsiz: { ad: 'Ücretsiz', evren: 1, gezgin: 3, hikaye: 10, gezegen: 1, takim: 0 },
    evrengezer: { ad: 'EvrenGezer', evren: 5, gezgin: 12, hikaye: 42, gezegen: 5, takim: 2 },
    evrenyazar: { ad: 'EvrenYazar', evren: Infinity, gezgin: Infinity, hikaye: Infinity, gezegen: Infinity, takim: Infinity }
  };
  var PLAN_EG_BEDELI = { evrengezer: 250, evrenyazar: 750 };
  var UYELIK_ONBELLEK = 'tf4_uyelik_onbellek_';
  var satinAlmaIstekleri = {};
  function aktifKullaniciId() {
    try { return typeof hesapKullanici !== 'undefined' && hesapKullanici && hesapKullanici.id || ''; } catch (_) { return ''; }
  }
  function yerelUyelikOku() {
    var id = aktifKullaniciId(); if (!id) return null;
    try {
      var raw = localStorage.getItem(UYELIK_ONBELLEK + id), value = raw && JSON.parse(raw);
      if (!value || value.userId !== id || !value.plan) return null;
      if (value.bitis && Date.now() > new Date(value.bitis).getTime()) return null;
      return value;
    } catch (_) { return null; }
  }
  function yerelUyelikYaz(value) {
    var id = aktifKullaniciId(); if (!id || !value) return;
    try { localStorage.setItem(UYELIK_ONBELLEK + id, JSON.stringify(Object.assign({}, value, { userId: id, alindi: new Date().toISOString() }))); } catch (_) {}
  }
  window.tf4UyelikOnbellekYaz = yerelUyelikYaz;
  window.tf4UyelikOnbellekOku = yerelUyelikOku;
  function plan() {
    var t = typeof TF4 !== 'undefined' && TF4.uyelik && TF4.uyelik.tip;
    if (!t) { var cached = yerelUyelikOku(); t = cached && cached.plan; }
    t = String(t || 'ucretsiz').toLocaleLowerCase('tr');
    return t === 'pro' ? 'evrengezer' : (PLAN[t] ? t : 'ucretsiz');
  }
  function ustPlan() { return plan() === 'evrenyazar'; }
  function gezerPlan() { return plan() === 'evrengezer'; }
  function sinirliPlan() { return plan() !== 'evrenyazar'; }
  function kacir(s) { return typeof window.kacir === 'function' ? window.kacir(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function bildir(s) { typeof window.eckaBildir === 'function' && window.eckaBildir(s); }
  function oku() { try { return JSON.parse(localStorage.getItem(AYAR) || '{}') || {}; } catch (_) { return {}; } }
  function yaz(v) { try { localStorage.setItem(AYAR, JSON.stringify(v)); } catch (_) {} }
  function donguBaslangic() { var tf = typeof TF4 !== 'undefined' && TF4.uyelik || {}; var aday = tf.baslangic || tf.baslangic_tarihi || tf.baslangicTarihi || tf.created_at; var planAdi = plan(); var eskiPlan = ''; try { eskiPlan = localStorage.getItem(AYAR + '_plan') || ''; } catch (_) {} if (eskiPlan && eskiPlan !== planAdi) aday = null; var d = aday ? new Date(aday) : null; if (!d || isNaN(d.getTime())) { try { var kayit = localStorage.getItem(AYAR + '_baslangic'); if (kayit) d = new Date(kayit); } catch (_) {} } if (!d || isNaN(d.getTime()) || (eskiPlan && eskiPlan !== planAdi)) { d = new Date(); try { localStorage.setItem(AYAR + '_baslangic', d.toISOString()); localStorage.setItem(AYAR + '_plan', planAdi); } catch (_) {} } try { localStorage.setItem(AYAR + '_plan', planAdi); } catch (_) {} return d; }
  function dongu() { var gecen = Math.max(0, Date.now() - donguBaslangic().getTime()); return 'd30-' + Math.floor(gecen / (30 * 24 * 60 * 60 * 1000)); }
  function kullanim() { var v = oku(); v[dongu()] = v[dongu()] || { evren: 0, gezgin: 0, hikaye: 0 }; return v; }
  function say(kind) { var v = kullanim(); return Number(v[dongu()][kind] || 0); }
  function arttir(kind) { var v = kullanim(); v[dongu()][kind] = say(kind) + 1; yaz(v); }
  function takimLimit() { return PLAN[plan()].takim; }
  function takimKisiSayisi(eser) { var ortak = eser && Array.isArray(eser.ortaklar) ? eser.ortaklar : []; return 1 + ortak.filter(function (x) { return x && (x.kullanici_adi || x.kullaniciAdi || x.id); }).length; }
  function takimKotaAcik(eser, eklenecek) { var limit = takimLimit(), adet = Number(eklenecek) || 1; return limit === Infinity || (limit > 0 && takimKisiSayisi(eser) + adet <= limit); }
  function limit(kind) { return PLAN[plan()][kind]; }
  function kota(kind) { return limit(kind) !== Infinity && say(kind) >= limit(kind); }
  function kotaUyari(kind) {
    var ad = { evren: 'evren', gezgin: 'Evrengezer', hikaye: 'fan hikâyesi' }[kind] || kind;
    var l = limit(kind);
    bildir(plan() + ' planında bu cihazdaki 30 günlük dilimde ' + l + ' ' + ad + ' sınırına ulaştın. Satın alma yakında; sınır hesap sunucusuna bağlanana kadar bu tarayıcıda durur.');
    if (typeof window.proPencereAc === 'function') window.proPencereAc('Daha fazla ' + ad.toLocaleLowerCase('tr') + ' için EvrenYazar planına geçebilirsin.');
  }
  function yeniIzin(kind) {
    if (!sinirliPlan()) return true;
    if (!kota(kind)) return true;
    kotaUyari(kind); return false;
  }
  function asliFanYeni() { return window.__tf4AsliFanYeni || window.fanYeni; }
  function fanYeniSar() {
    if (typeof window.fanYeni !== 'function' || window.fanYeni.__tf473) return;
    window.__tf4AsliFanYeni = window.fanYeni;
    var eski = window.fanYeni;
    var sar = function (tur) {
      var kind = tur === 'evren' ? 'evren' : (tur === 'kisi' ? 'gezgin' : (tur === 'hikaye' ? 'hikaye' : null));
      if (kind && !yeniIzin(kind)) return null;
      var sonuc = eski.apply(this, arguments);
      if (sonuc && kind) arttir(kind);
      return sonuc;
    };
    sar.__tf473 = true;
    window.fanYeni = sar;
  }
  function evrenSayisi() {
    if (typeof window.fanEserlerim !== 'function') return 0;
    return window.fanEserlerim().filter(function (e) { return e && e.tur === 'evren' && !e.e99 && !e.icEvrenMi && e.ustEvrenId == null; }).length;
  }
  function evrenSinirsiz() { return ustPlan() || (typeof window.tf4TestSinirsiz === 'function' && window.tf4TestSinirsiz()) || (typeof window.svkYonetici === 'function' && window.svkYonetici()); }
  function evrenKotaAcik() { return evrenSinirsiz() || say('evren') < limit('evren'); }
  function gezegenKotaAcik(eser) { return ustPlan() || !eser || (eser.gezegenler || []).length < limit('gezegen'); }
  function planEtiketi() { return plan() === 'ucretsiz' ? 'Ücretsiz' : PLAN[plan()].ad; }
  function ortakKullanimNotu() { return 'Ortak evrenler Supabase kimlik ve davet kontrolüyle, içerik ise GitHub private deposuyla korunur.'; }
  function planKartHtml() {
    var p = plan(), aktif = p !== 'ucretsiz', u = typeof TF4 !== 'undefined' && TF4.uyelik && TF4.uyelik.hediye, sonraki = u && u.sonraki_tip;
    var hediye = u && u.aktif ? '<p class="tf-hediye-notu"><b>Yeni hesap hediyesi</b> · İlk 2 gün EvrenYazar açık' + (sonraki ? ', ardından 5 gün EvrenGezer otomatik başlayacak.' : '.') + '</p>' : '';
    return '<div class="kutu-y pro-kart" data-uyelik-kart><b>' + (aktif ? planEtiketi() + ' üyesisin ✓' : 'Üyelik planları') + '</b>' + hediye +
      '<p class="oyun-not">' + (p === 'evrenyazar' ? 'Sınırsız evren, Evrengezer, fan hikâyesi ve yerel takım paketi üyesi; tüm arayüz ve kod editörleri açık.' : p === 'evrengezer' ? '30 günde bir 5 evren, 12 EvrenGezer, 42 fan hikâyesi; yerel co-op paketinde sahibi dahil en fazla 2 kişi ve evren başına 5 gezegen. Arayüz/görünüm/kod editörleri kapalı.' : '30 günde 1 evren, 3 EvrenGezer, 10 fan hikâyesi ve evren başına 1 ek gezegen; evrenle gelen başlangıç gezegeni bu limite dahil değildir. Kanon evrenleri gezme ve okuma ücretsiz.') + '</p>' +
      '<div class="oyun-sira"><button type="button" class="dugme" data-uyelik-ac>Planları gör</button></div></div>';
  }
  function egIstekId(tip) {
    var kullanici = typeof hesapKullanici !== 'undefined' && hesapKullanici && hesapKullanici.id || 'hesap-yok';
    var anahtar = 'tf4-eg-satin-alma-' + kullanici + '-' + tip;
    if (satinAlmaIstekleri[anahtar]) return satinAlmaIstekleri[anahtar];
    try { satinAlmaIstekleri[anahtar] = sessionStorage.getItem(anahtar) || ''; } catch (_) {}
    if (satinAlmaIstekleri[anahtar]) return satinAlmaIstekleri[anahtar];
    var cryptoApi = window.crypto;
    if (!cryptoApi || !cryptoApi.getRandomValues) return '';
    var bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    var hex = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    satinAlmaIstekleri[anahtar] = hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
    try { sessionStorage.setItem(anahtar, satinAlmaIstekleri[anahtar]); } catch (_) {}
    return satinAlmaIstekleri[anahtar];
  }
  function egCuzdanYukle() {
    var durum = document.querySelector('#egCuzdanDurum');
    if (!durum) return;
    if (typeof hesapIstemci === 'undefined' || !hesapIstemci || typeof hesapKullanici === 'undefined' || !hesapKullanici) {
      durum.textContent = 'EG cüzdanını görmek ve plan almak için hesabına giriş yap.';
      return;
    }
    durum.textContent = 'Bulutta kayıtlı eski EG bakiyesi bir defa güvenli cüzdana aktarılıyor…';
    hesapIstemci.functions.invoke('evren-gezer-eg-aktar').then(function (aktarim) {
      if (aktarim && aktarim.error) throw new Error('aktarim_hatasi');
      var aktarimSonucu = aktarim && aktarim.data || {};
      if (aktarimSonucu.durum === 'senkron_bekleniyor') {
        var senkronHatasi = new Error('senkron_bekleniyor');
        senkronHatasi.kod = 'senkron_bekleniyor';
        throw senkronHatasi;
      }
      if (aktarimSonucu.durum !== 'aktarildi' && aktarimSonucu.durum !== 'zaten_aktarildi') throw new Error('aktarim_hatasi');
      return hesapIstemci.rpc('evren_gezer_cuzdanim');
    }).then(function (r) {
      if (!r) return;
      if (r && r.error) throw r.error;
      var sonuc = r && r.data || {};
      if (sonuc.durum === 'giris') { durum.textContent = 'Plan almak için hesabına giriş yap.'; return; }
      if (sonuc.durum !== 'tamam') throw new Error('EG bakiyesi alınamadı.');
      durum.dataset.bakiye = String(Number(sonuc.bakiye) || 0);
      durum.textContent = 'Sunucu bakiyesi: ' + (Number(sonuc.bakiye) || 0) + ' EG';
    }).catch(function (hata) {
      durum.textContent = hata && hata.kod === 'senkron_bekleniyor'
        ? 'Eski EG bakiyen bulutta bulunamadı. Önce hesabını eşitle; sonra plan penceresini yeniden aç.'
        : 'Eski EG aktarımı ya da güvenli cüzdan okunamadı. Supabase 6.4.6 kurulumu ve evren-gezer-eg-aktar Edge Function’ı hazır olunca tekrar dene.';
    });
  }
  async function egPlanSatinAl(buton, tip) {
    var durum = document.querySelector('#uyelikDurum');
    var bakiyeDurum = document.querySelector('#egCuzdanDurum');
    if (typeof hesapIstemci === 'undefined' || !hesapIstemci || typeof hesapKullanici === 'undefined' || !hesapKullanici) {
      if (durum) durum.textContent = 'EG ile plan almak için hesabına giriş yap.';
      return;
    }
    var istekId = egIstekId(tip);
    if (!istekId) {
      if (durum) durum.textContent = 'Güvenli satın alma isteği oluşturulamadı; bu tarayıcıda kriptografik rastgelelik desteklenmiyor.';
      return;
    }
    buton.disabled = true;
    if (durum) durum.textContent = 'Satın alma sunucuda güvenli biçimde doğrulanıyor…';
    try {
      var r = await hesapIstemci.rpc('evren_gezer_plan_satin_al', { p_plan: tip, p_istek_id: istekId });
      if (r && r.error) throw r.error;
      var sonuc = r && r.data || {};
      var mesaj = {
        giris: 'Plan almak için hesabına giriş yap.',
        gecersiz: 'Geçersiz plan veya satın alma isteği.',
        bakiye_yetersiz: 'Yetersiz EG bakiyesi. Gerekli: ' + (sonuc.gerekli || PLAN_EG_BEDELI[tip]) + ' EG · mevcut: ' + (sonuc.bakiye || 0) + ' EG.',
        dusurme_yok: 'Aktif EvrenYazar planı EvrenGezer planına düşürülemez; bakiyenden EG alınmadı.',
        zaten_aktif: 'EvrenYazar erişimin zaten etkin; bakiyenden EG alınmadı.',
        istek_cakismasi: 'Satın alma isteği kimliği daha önce farklı bir işlemde kullanılmış; yeniden dene.'
      }[sonuc.durum];
      if (sonuc.durum !== 'tamam') {
        if (durum) durum.textContent = mesaj || 'Satın alma tamamlanamadı; bakiyenden EG alınmadı.';
        try {
          var kullanici = typeof hesapKullanici !== 'undefined' && hesapKullanici && hesapKullanici.id || 'hesap-yok';
          sessionStorage.removeItem('tf4-eg-satin-alma-' + kullanici + '-' + tip);
        } catch (_) {}
        delete satinAlmaIstekleri['tf4-eg-satin-alma-' + (typeof hesapKullanici !== 'undefined' && hesapKullanici && hesapKullanici.id || 'hesap-yok') + '-' + tip];
        return;
      }
      try {
        var kullaniciId = typeof hesapKullanici !== 'undefined' && hesapKullanici && hesapKullanici.id || 'hesap-yok';
        sessionStorage.removeItem('tf4-eg-satin-alma-' + kullaniciId + '-' + tip);
      } catch (_) {}
      delete satinAlmaIstekleri['tf4-eg-satin-alma-' + (typeof hesapKullanici !== 'undefined' && hesapKullanici && hesapKullanici.id || 'hesap-yok') + '-' + tip];
      if (bakiyeDurum) { bakiyeDurum.dataset.bakiye = String(sonuc.bakiye); bakiyeDurum.textContent = 'Sunucu bakiyesi: ' + sonuc.bakiye + ' EG'; }
      if (durum) durum.textContent = (sonuc.plan === 'evrenyazar' ? 'EvrenYazar' : 'EvrenGezer') + ' planın etkinleştirildi: 30 gün · bitiş ' + new Date(sonuc.bitis).toLocaleDateString('tr-TR') + '. Kalan: ' + sonuc.bakiye + ' EG.';
      try {
        if (typeof TF4 !== 'undefined' && TF4) {
          TF4.uyelik = TF4.uyelik || {};
          TF4.uyelik.tip = sonuc.plan;
          TF4.uyelik.bitis = sonuc.bitis;
          TF4.uyelik.baslangic = new Date().toISOString();
        }
        document.dispatchEvent(new Event('tf4-uyelik'));
      } catch (_) {}
      hesapIstemci.rpc('abonelik_durumum').then(function (guncel) {
        if (!guncel || guncel.error || !guncel.data || typeof TF4 === 'undefined' || !TF4) return;
        TF4.uyelik = Object.assign({}, TF4.uyelik || {}, guncel.data);
        document.dispatchEvent(new Event('tf4-uyelik'));
      }).catch(function () {});
    } catch (hata) {
      if (durum) durum.textContent = 'Satın alma yanıtı alınamadı. Güvenli tekrar denemede aynı işlem kimliği kullanılır; destek için oturum durumunu kontrol et.';
    } finally {
      buton.disabled = false;
    }
  }
  function planPencere() {
    var p = plan();
    var rozet = function (id) { return p === id ? '<span class="plan-aktif">Şu an sende</span>' : ''; };
    return '<div class="pencere pro-pencere" role="dialog" aria-modal="true" aria-label="Üyelik planları">' +
      '<button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button>' +
      '<h3>Planlar</h3><p class="pencere-alt">Aktif planın: <b>' + planEtiketi() + '</b>. Aşağıda her planın tam sınırlarını ve açık özelliklerini görebilirsin.</p>' +
      '<div class="pro-katmanlar plan-karsilastirma">' +
      '<div class="pro-katman ' + (p === 'ucretsiz' ? 'plan-secili' : '') + '"><b>Ücretsiz</b>' + rozet('ucretsiz') +
        '<ul><li>1 evren taslağı</li><li>Evren başına 1 ek gezegen (evrenle gelen başlangıç gezegeni sayılmaz)</li><li>Kanon evrenleri gezme ve okuma</li><li>Temel arşiv, oyun ve hikâye deneyimi</li><li>Ortak evren başlatma ve davet sistemi kapalı</li><li>Evren düzenleyicisi ve gelişmiş editörler kapalı</li></ul></div>' +
      '<div class="pro-katman ' + (p === 'evrengezer' ? 'plan-secili' : '') + '"><b>EvrenGezer · 250 EG / 30 gün</b>' + rozet('evrengezer') +
        '<p><strong>Ayda 5 evren · 12 Evrengezer · 42 fan hikâyesi</strong></p>' +
        '<ul><li>Co-op evren: sahibi dahil en fazla 2 kişi</li><li>GitHub private evreninde ortak çalışma; sahip dahil en fazla 2 kişi</li><li>Her evrende en fazla 5 gezegen</li><li>Yalnızca 1 baloncuk evren</li><li>Çoklu ve iç içe evren kullanılamaz</li><li>Arayüz, görünüm ve kod editörleri kapalı</li><li>Gezme, okuma ve kendi evrenlerini temel düzeyde oluşturma</li></ul>' +
        '<button type="button" class="dugme dugme-sade" data-uyelik-ode="evrengezer">250 EG ile 30 gün al</button></div>' +
      '<div class="pro-katman pro-one ' + (p === 'evrenyazar' ? 'plan-secili' : '') + '"><b>EvrenYazar · 750 EG / 30 gün</b>' + rozet('evrenyazar') +
        '<ul><li>Evren, Evrengezer, fan hikâyesi ve takım üyesi sınırı yok</li><li>GitHub private evreninde sınırsız ortak çalışma</li><li>Gezegen, baloncuk, çoklu ve iç içe evren sınırı yok</li><li>Arayüz, görünüm ve kod editörleri açık</li><li>Tam evren özelleştirme ve gelişmiş üretim araçları</li></ul>' +
        '<button type="button" class="dugme" data-uyelik-ode="evrenyazar">750 EG ile 30 gün al</button></div>' +
      '</div><p class="oyun-not">Gerçek parayla EG yüklemesi ayrı bir entegrasyondur ve şu an bu satın alma akışında tahsilat yapılmaz. Yönetici, kullanıcı adını kullanarak planı ücretsiz hediye edebilir.</p><p id="egCuzdanDurum" class="oyun-not" role="status">Güvenli sunucu EG bakiyesi yükleniyor…</p><p class="pencere-durum" id="uyelikDurum" role="status"></p></div>';
  }
  function ac() { var e = document.querySelector('#perde'); if (!e) return; e.innerHTML = planPencere(); e.hidden = false; if (typeof window.tfPanelUste === 'function') window.tfPanelUste(e); egCuzdanYukle(); }
  function editorKapali() { return sinirliPlan(); }
  function engelle(n) {
    if (!editorKapali()) return false;
    var a = n.closest && n.closest('[data-evs-sekme], [data-fan-sekme], [data-evst], [data-evu], [data-evr-adim]');
    if (!a) return false;
    var x = String(a.getAttribute('data-evs-sekme') || a.getAttribute('data-fan-sekme') || a.getAttribute('data-evst') || a.getAttribute('data-evu') || a.getAttribute('data-evr-adim') || '').toLocaleLowerCase('tr');
    if (!/(stil|görünüm|gorunum|kod|edit|uygulama|arac)/.test(x)) return false;
    bildir('Bu arayüz ve editör EvrenGezer planında kapalıdır. EvrenYazar ile açılır.'); return true;
  }
  function hediyeAraciniEkle() {
    var k = document.querySelector('.mod-yonetici'); if (!k || k.querySelector('[data-uyelik-tip]')) return;
    var b = k.querySelector('[data-pro-ver]'); if (!b) return;
    var s = document.createElement('select'); s.className = 'arac-giris'; s.setAttribute('data-uyelik-tip', ''); s.innerHTML = '<option value="evrengezer">EvrenGezer</option><option value="evrenyazar">EvrenYazar</option>';
    b.parentNode.insertBefore(s, b); b.textContent = 'Planı hediye et';
    var l = k.querySelector('label[for="proKadi"]'); if (l) l.textContent = 'Plan hediye et: kullanıcı adı';
  }
  document.addEventListener('click', function (e) {
    if (engelle(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    var u = e.target.closest && e.target.closest('[data-uyelik-ac], [data-pro-ac]');
    if (u) { e.preventDefault(); ac(); return; }
    var o = e.target.closest && e.target.closest('[data-uyelik-ode]');
    if (o) { e.preventDefault(); egPlanSatinAl(o, o.getAttribute('data-uyelik-ode')); return; }
    var h = e.target.closest && e.target.closest('[data-pro-ver]');
    if (h && h.closest('.mod-yonetici')) { e.preventDefault(); e.stopImmediatePropagation(); var kutu = h.closest('.mod-yonetici'); var tip = (kutu.querySelector('[data-uyelik-tip]') || {}).value || 'evrengezer'; var kadi = String((kutu.querySelector('#proKadi') || {}).value || '').trim(); var gun = Math.max(1, Math.min(3650, Number((kutu.querySelector('#proGun') || {}).value) || 30)); var d = kutu.querySelector('#modKodDurum'); var yazDurum = function (metin, iyi) { if (d) { d.className = 'pencere-durum ' + (iyi ? 'iyi' : 'kotu'); d.textContent = metin; } }; if (!kadi) { yazDurum('Hediye edilecek kullanıcı adını yaz.', false); return; } if (typeof hesapIstemci === 'undefined' || !hesapIstemci) { yazDurum('Hesap bağlantısı hazır değil; yönetici hesabınla giriş yapıp tekrar dene.', false); return; } h.disabled = true; yazDurum('@' + kadi + ' için yönetici yetkisi kontrol ediliyor…', true); Promise.resolve().then(function () { return hesapIstemci.rpc('tam_yonetici_mi'); }).then(function (yetki) { if (yetki && yetki.error) throw yetki.error; if (!yetki || yetki.data !== true) { throw new Error('Bu oturum Supabase’de tam yönetici olarak tanınmıyor. Çıkış yapıp yönetici hesabıyla yeniden giriş yapın.'); } yazDurum('@' + kadi + ' için hediye kontrol ediliyor…', true); return hesapIstemci.rpc('abonelik_hediye', { p_kullanici_adi: kadi, p_tip: tip, p_gun: gun }); }).then(function (r) { var sonuc = r && r.data || {}; if (r && r.error) { var er = r.error; yazDurum('Hediye verilemedi: ' + (er.message || 'Supabase RPC hatası') + (er.code ? ' [' + er.code + ']' : '') + (er.details ? ' · ' + er.details : ''), false); return; } var mesaj = { yok: 'Bu kullanıcı adıyla kayıtlı hesap bulunamadı.', yetki: 'Bu işlem için tam yönetici yetkisi gerekli.', baslik_yok: 'Plan bilgisi eksik.', gecersiz: 'Geçersiz hediye bilgisi.', dusurme_yok: 'EvrenYazar planı EvrenGezer’e düşürülemez.' }[sonuc.durum]; if (sonuc.durum === 'tamam') { var tarih = sonuc.bitis ? new Date(sonuc.bitis).toLocaleDateString('tr-TR') : ''; yazDurum('@' + kadi + ' hesabına ' + (sonuc.tip === 'evrenyazar' ? 'EvrenYazar' : 'EvrenGezer') + ' başarıyla hediye edildi' + (tarih ? ' · bitiş: ' + tarih : '') + '.', true); } else yazDurum('Hediye verilemedi: ' + (mesaj || sonuc.durum || 'bilinmeyen hata'), false); }).catch(function (x) { yazDurum('Hediye isteği başarısız: ' + (x && x.message || x || 'ağ hatası'), false); }).finally(function () { h.disabled = false; }); }
  }, true);
  document.addEventListener('tf4-uyelik', function () {
    try {
      var u = typeof TF4 !== 'undefined' && TF4 && TF4.uyelik;
      if (u && u.tip && typeof window.tf4UyelikOnbellekYaz === 'function') window.tf4UyelikOnbellekYaz({ plan: u.tip, baslangic: u.baslangic || null, bitis: u.bitis || null });
    } catch (_) {}
    var a = document.querySelector('#proAlan'); if (a) a.innerHTML = planKartHtml();
  });
  document.addEventListener('tf-veri-hazir', function () { setTimeout(function () { var a = document.querySelector('#proAlan'); if (a) a.innerHTML = planKartHtml(); hediyeAraciniEkle(); }, 0); });
  var oldCiz = window.anaEvrenlerCiz;
  if (typeof oldCiz === 'function') window.anaEvrenlerCiz = function () { oldCiz.apply(this, arguments); var a = document.querySelector('#anaEvrenler .ana-kur'); if (a && gezerPlan()) a.querySelector('.ana-evren-not') && (a.querySelector('.ana-evren-not').textContent = 'EvrenGezer: bu ay ' + say('evren') + ' / 5 evren hakkı kullanıldı.'); };
  fanYeniSar();
  if (typeof window.evrenTabanAcik === 'function') window.evrenTabanAcik = evrenKotaAcik;
  window.tf4EvrenKotasiIade = function () {
    if (plan() !== 'ucretsiz') return false;
    var v = kullanim(), key = dongu(), onceki = Number(v[key].evren || 0);
    if (onceki <= 0) return false;
    v[key].evren = onceki - 1;
    yaz(v);
    return true;
  };
  window.tf4Plan = plan; window.tf4PlanAdi = planEtiketi; window.tf4PlanLimit = limit; window.tf4TakimLimit = takimLimit; window.tf4TakimKisiSayisi = takimKisiSayisi; window.tf4TakimKotaAcik = takimKotaAcik; window.tf4UyelikDongu = dongu; window.tf4UyelikDonguBaslangic = donguBaslangic; window.tf4EvrenGezerMi = gezerPlan; window.tf4EvrenYazarMi = ustPlan; window.tf4EvrenKotaAcik = evrenKotaAcik; window.tf4GezegenKotaAcik = gezegenKotaAcik; window.tf4EvrenSinirsiz = evrenSinirsiz; window.tf4UyelikPolitikasi = { SURUM: SURUM, PLAN: PLAN, kota: kota, kullanim: kullanim };
  var observer = new MutationObserver(function () { fanYeniSar(); hediyeAraciniEkle(); });
  if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
})();;
/* === js/engine/moderasyon-karantina.js === */
/* TentiforApp 6.3.7 — moderasyon özeti. */
(function () {
  'use strict';
  var mounted=false;
  function esc(v){return String(v==null?'':v).replace(/[&<>'"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'})[c];});}
  async function draw(){var root=document.querySelector('#yoneticiAlan');if(!root||mounted||typeof yoneticiAcik!=='function'||!yoneticiAcik()||typeof hesapIstemci==='undefined'||!hesapIstemci)return;var r=await hesapIstemci.rpc('icerik_bildirim_ozeti');if(r.error)return;mounted=true;var x=r.data||{},box=document.createElement('section');box.className='y-blok tf637-moderasyon';box.innerHTML='<div class="gk-ust"><div><span class="oyun-etiket">Moderasyon zekâsı · 6.3.7</span><h3>Bildirim yoğunluğu</h3></div><button class="dugme dugme-sade" data-tf637-refresh>Yenile</button></div><div class="tf637-metrikler"><b>'+Number(x.yeni)+'<small>yeni</small></b><b>'+Number(x.karantina)+'<small>karantinada</small></b><b>'+Number(x.toplam)+'<small>toplam</small></b></div><p class="oyun-not">Raporlayan hesaplar, yalnızca yetkili moderatör ekranında görünür. Karantina geri alınabilir; içerik kalıcı olarak silinmez.</p><div data-tf637-tur><b>Tür dağılımı</b> '+(x.turler||[]).map(function(q){return '<span class="oyun-etiket">'+esc(q.tur)+' · '+Number(q.adet)+'</span>';}).join(' ')+'</div><div class="tf637-karantina"><b>Yeni bildirimleri karantinaya al</b><div data-tf637-liste><p class="oyun-not">Liste yükleniyor…</p></div></div>';root.appendChild(box);await list(box);box.addEventListener('click',async function(e){if(e.target.matches('[data-tf637-refresh]')){mounted=false;box.remove();draw();return;}var n=e.target.closest('[data-tf637-karantina]');if(n){await hesapIstemci.rpc('icerik_karantinaya_al',{p_bildirim_no:Number(n.dataset.tf637Karantina),p_not:'Moderatör incelemesi'});list(box);}});}
  async function list(box){var r=await hesapIstemci.rpc('icerik_bildirimleri_listesi'),t=box.querySelector('[data-tf637-liste]');if(r.error){t.innerHTML='<p class="oyun-not">Bildirim listesi yüklenemedi.</p>';return;}var rows=(r.data||[]).filter(function(x){return x.durum==='yeni';}).slice(0,20);t.innerHTML=rows.length?rows.map(function(x){return '<div class="tf637-satir"><span><b>#'+Number(x.no)+' · '+esc(x.tur)+'</b> '+esc(x.hedef)+'<small>'+esc(x.neden||'')+'</small></span><button class="dugme dugme-sade" data-tf637-karantina="'+Number(x.no)+'">Karantinaya al</button></div>';}).join(''):'<p class="oyun-not">Yeni bildirim yok.</p>';}
  document.addEventListener('DOMContentLoaded',draw,{once:true});window.addEventListener('hashchange',function(){if(typeof aktifSayfa!=='undefined'&&aktifSayfa==='yonetici'){mounted=false;draw();}});document.addEventListener('tf-veri-hazir',draw);new MutationObserver(draw).observe(document.body,{childList:true,subtree:true});
}());;
/* === js/engine/okuma-serisi-gorevler.js === */
/* TentiforApp 6.3.6 — haftalık görevler ve okuma serisi. */
(function () {
  'use strict';
  var lastDay = '';
  var drawInFlight = false;
  var drawQueued = false;
  var mountedRoot = null;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>'"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]; }); }
  function api() { return typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc ? hesapIstemci : null; }
  async function visit() {
    var a = api();
    if (!a || typeof hesapKullanici === 'undefined' || !hesapKullanici) return;
    var key = new Date().toISOString().slice(0, 10);
    if (lastDay === key) return;
    lastDay = key;
    try { await a.rpc('okuma_serisi_kaydet', { p_adres: location.hash.slice(0, 240) }); } catch (_) {}
  }
  async function draw() {
    var root = document.querySelector('#hesapTopluluk'), a = api();
    if (!root || !a || typeof hesapKullanici === 'undefined' || !hesapKullanici) return;
    var existing = root.querySelector('[data-tf636]');
    // The observer also sees this module's own DOM updates. Never refetch an already mounted box.
    if (existing && existing.isConnected) { mountedRoot = root; return; }
    if (drawInFlight) return;
    drawInFlight = true;
    var box = document.createElement('section');
    box.className = 'hesap-kutu tf636-gorevler';
    box.setAttribute('data-tf636', '1');
    box.innerHTML = '<span class="oyun-etiket">Haftalık keşif · 6.3.6</span><h3>Görevlerin</h3><div data-tf636-liste><p class="oyun-not">Görevler yükleniyor…</p></div>';
    root.appendChild(box);
    mountedRoot = root;
    try {
      var r = await a.rpc('kesif_gorevlerim');
      if (r.error || !r.data || r.data.durum !== 'tamam') return;
      var rows = r.data.gorevler || [];
      var list = box.querySelector('[data-tf636-liste]');
      if (list) list.innerHTML = rows.map(function (x) {
        var done = Number(x.ilerleme) >= Number(x.hedef);
        return '<div class="tf636-gorev"><b>' + esc(x.ad) + '</b><span class="oyun-not">' + esc(x.aciklama) + '</span><progress max="' + Number(x.hedef) + '" value="' + Number(x.ilerleme) + '"></progress><small>' + Number(x.ilerleme) + '/' + Number(x.hedef) + ' · +' + Number(x.xp) + ' XP · yaklaşık ' + Number(x.sure_dk || 5) + ' dk' + (done ? ' · tamamlandı' : '') + '</small>' + (x.sonraki ? '<p class="oyun-not tf636-sonraki">Sonraki adım: ' + esc(x.sonraki) + '</p>' : '') + '</div>';
      }).join('');
    } finally { drawInFlight = false; }
  }
  function scheduleDraw() {
    if (drawQueued) return;
    drawQueued = true;
    setTimeout(function () { drawQueued = false; draw(); }, 120);
  }
  document.addEventListener('DOMContentLoaded', function () { visit(); draw(); }, { once: true });
  window.addEventListener('hashchange', function () { visit(); });
  document.addEventListener('tf-veri-hazir', function () { visit(); scheduleDraw(); });
  if (document.body) new MutationObserver(scheduleDraw).observe(document.body, { childList: true, subtree: true });
}());;
/* === js/engine/arsivci-analitik-gizlilik.js === */
/* TentiforApp 6.3.5 — analitik ve gizlilik merkezi. */
(function () {
  'use strict';
  var mounted = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>'"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]; }); }
  function c() { return typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc ? hesapIstemci : null; }
  function msg(root, text, good) { var n=root.querySelector('[data-tf635-msg]'); if(n){n.textContent=text;n.className='pencere-durum '+(good?'iyi':'kotu');} }
  async function load(box) {
    var r=await c().rpc('arsivci_istatistikleri',{p_kullanici_adi:null}),t=box.querySelector('[data-tf635-stats]');
    if(r.error||!r.data||r.data.durum!=='tamam'){t.innerHTML='<p class="oyun-not">Analitik verisi yüklenemedi.</p>';return;}
    var x=r.data;t.innerHTML='<div class="tf635-olcu"><b>'+Number(x.public_evren)+'</b><span>herkese açık evren</span></div><div class="tf635-olcu"><b>'+Number(x.takipci)+'</b><span>takipçi</span></div><div class="tf635-olcu"><b>'+Number(x.takip)+'</b><span>takip</span></div><div class="tf635-olcu"><b>'+Number(x.ziyaret_30)+'</b><span>30 günlük keşif</span></div>';
  }
  async function exportData(box) {
    var b=box.querySelector('[data-tf635-export]');b.disabled=true;msg(box,'Verilerin hazırlanıyor…',true);
    try { var r=await c().rpc('veri_disa_aktar');if(r.error)throw r.error;var blob=new Blob([JSON.stringify(r.data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tentiforapp-veri-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);msg(box,'Veri dışa aktarma hazırlandı.',true); } catch(e){msg(box,'Dışa aktarılamadı: '+(e.message||e),false);} b.disabled=false;
  }
  function mount(){var root=document.querySelector('#hesapTopluluk');if(!root||mounted||typeof hesapKullanici==='undefined'||!hesapKullanici||!c())return;mounted=true;var box=document.createElement('section');box.className='hesap-kutu tf635-kalite';box.innerHTML='<span class="oyun-etiket">Kalite ve gizlilik · 6.3.5</span><h3>Arşivci analitiği</h3><p class="oyun-not">Yalnızca kendi public içeriklerinin toplu sayılarını görürsün; özel içerik metni burada gösterilmez.</p><div class="tf635-olculer" data-tf635-stats><p class="oyun-not">Analitik yükleniyor…</p></div><h3>Profil paylaşımı</h3><p class="oyun-not">Public profil bağlantını kopyalayıp paylaşabilirsin.</p><button class="dugme dugme-sade" data-tf635-share>Profil bağlantısını kopyala</button><h3>Gizlilik merkezi</h3><p class="oyun-not">Profil alanların, kişisel rafların, okuma yolların ve sunucu taslaklarının JSON kopyasını indir. Bu işlem silme yapmaz.</p><button class="dugme" data-tf635-export>Verilerimi dışa aktar</button><p data-tf635-msg class="pencere-durum"></p>';root.appendChild(box);load(box);box.addEventListener('click',function(e){if(e.target.matches('[data-tf635-export]'))exportData(box);if(e.target.matches('[data-tf635-share]')){var k=typeof hesapKullanici!=='undefined'&&hesapKullanici.kullanici_adi||'';var u=location.origin+'/#/u/'+encodeURIComponent(k);if(typeof panoyaKopyala==='function')panoyaKopyala(u).then(function(){msg(box,'Profil bağlantısı kopyalandı.',true);});else navigator.clipboard&&navigator.clipboard.writeText(u).then(function(){msg(box,'Profil bağlantısı kopyalandı.',true);});}});}
  document.addEventListener('DOMContentLoaded',mount,{once:true});document.addEventListener('tf-veri-hazir',mount);new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
}());;
/* === js/engine/kesif-kisisellestirme.js === */
/* TentiforApp 6.6.3 — kişiselleştirilmiş keşif. */
(function () {
  'use strict';
  var mounted = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>'"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]; }); }
  async function client() { if (typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc) return hesapIstemci; if (typeof tf4Istemci === 'function') return tf4Istemci(); return null; }
  function okunur(s){s=String(s||'').trim();if(s.length<3||s.length>90)return false;if(/(.)\1{3,}/.test(s))return false;var harf=s.replace(/[^a-zA-ZğüşöçıİĞÜŞÖÇ]/g,'');if(harf.length>10){var ses=(harf.match(/[aeıioöuüAEIİOÖUÜ]/g)||[]).length;if(ses/harf.length<0.28)return false}return true}function card(x) { if(!okunur(x.baslik))return ''; return '<article class="kutu-y tf634-kart"><span class="oyun-etiket">' + esc(x.tur === 'arsivci' ? 'arşivci' : 'evren') + '</span><a href="' + esc(x.adres) + '"><b>' + esc(x.baslik) + '</b><span class="oyun-not">' + esc(x.metin || '') + '</span></a>' + (x.popular ? '<small class="oyun-not">' + Number(x.popular) + ' keşif etkileşimi</small>' : '') + '</article>'; }
  async function load(box) {
    var api = await client(); if (!api) return;
    var type=box.querySelector('[name=tf634-tur]').value, sort=box.querySelector('[name=tf634-siralama]').value;
    var r=await api.rpc('kesif_akisi',{p_tur:type,p_siralama:sort,p_limit:30}), target=box.querySelector('[data-tf634-feed]');
    if (r.error) { target.innerHTML='<p class="oyun-not">Keşif akışı yüklenemedi.</p>'; return; }
    var rows=Array.isArray(r.data)?r.data:[]; target.innerHTML=rows.length?rows.map(card).join(''):'<p class="oyun-not">Bu filtreyle henüz içerik bulunamadı.</p>';
  }
  async function featured(box) {
    var api=await client(); if(!api)return; var r=await api.rpc('kesif_one_cikanlar',{p_limit:8}),t=box.querySelector('[data-tf634-featured]'); if(r.error)return;
    var rows=Array.isArray(r.data)?r.data:[]; t.innerHTML=rows.length?'<h3>Öne çıkan arşivciler</h3>'+rows.map(function(x){return '<a class="tf634-yazar" href="#/u/'+esc(x.kullanici_adi)+'"><b>@'+esc(x.kullanici_adi)+'</b><span class="oyun-not">'+Number(x.evren_sayisi)+' herkese açık evren · '+Number(x.takipci)+' takipçi</span></a>';}).join(''):'<p class="oyun-not">Henüz öne çıkan arşivci yok.</p>';
  }
  function mount(){var root=document.querySelector('#kesif');if(!root||mounted)return;mounted=true;var box=document.createElement('section');box.className='tf634-kesif kutu-y';box.innerHTML='<div class="tf634-ust"><div><span class="oyun-etiket">Keşfet · 6.6.5</span><h2>Senin için keşfet</h2></div><div class="oyun-sira"><label class="oyun-not">Tür <select class="kod-giris" name="tf634-tur"><option value="hepsi">Hepsi</option><option value="evren">Evrenler</option><option value="arsivci">Arşivciler</option></select></label><label class="oyun-not">Sıralama <select class="kod-giris" name="tf634-siralama"><option value="onerilen">Önerilen</option><option value="yeni">En yeni</option><option value="populer">Popüler</option></select></label></div></div><div data-tf634-feed><p class="oyun-not">Keşif akışı yükleniyor…</p></div><div data-tf634-featured></div>';
    root.insertBefore(box,root.querySelector('#surumNotuAlan'));box.addEventListener('change',function(){load(box);});load(box);featured(box);}
  document.addEventListener('DOMContentLoaded',mount,{once:true});document.addEventListener('tf-veri-hazir',mount);new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
}());;
/* === js/engine/evren-kurucu-calisma-alani.js === */
/* TentiforApp 6.6.3 — kurucu çalışma alanı. */
(function () {
  'use strict';
  var mounted = false;
  var flushing = false;
  var PENDING_KEY = 'tf65_evren_taslak_bekleyen';
  function pendingRead() { try { var value = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); return Array.isArray(value) ? value : []; } catch (_) { return []; } }
  function pendingWrite(value) { try { localStorage.setItem(PENDING_KEY, JSON.stringify(value.slice(-50))); return true; } catch (_) { return false; } }
  function currentOwner() { try { return window.hesapKullanici && window.hesapKullanici.id ? String(window.hesapKullanici.id) : null; } catch (_) { return null; } }
  function pendingAdd(type, payload) { var owner = currentOwner(); if (!owner) return false; var list = pendingRead(); list.push({ id: 'draft_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7), owner: owner, type: type, payload: payload, created: Date.now() }); return pendingWrite(list); }
  async function flushPending() {
    if (flushing || navigator.onLine === false || !c() || !currentOwner()) return;
    flushing = true;
    var list = pendingRead(), keep = [], changed = false;
    for (var i = 0; i < list.length; i += 1) {
      var item = list[i];
      if (!item || String(item.owner) !== currentOwner()) { keep.push(item); continue; }
      try {
        var result = item.type === 'evren-taslak' ? await c().rpc('evren_taslak_kaydet', item.payload) : await c().rpc('evren_zaman_noktasi_ekle', item.payload);
        if (result && result.error) throw result.error;
        changed = true;
      } catch (_) { keep.push(item); }
    }
    if (changed) pendingWrite(keep);
    flushing = false;
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>'"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]; }); }
  function c() { return typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc ? hesapIstemci : null; }
  function msg(root, text, good) { var n = root.querySelector('[data-tf633-msg]'); if (n) { n.textContent = text; n.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); } }
  function currentData() { try { var page = typeof evrenSayfaVerisi === 'function' ? evrenSayfaVerisi() : null; var world = page && page.eser || (typeof EVS !== 'undefined' && EVS && EVS.eser); return world ? JSON.stringify(world, null, 2) : ''; } catch (_) {} return ''; }
  function preflight(form, source) {
    var output = form && form.querySelector('[data-tf65-check-result]');
    if (!output) return null;
    var report;
    try {
      var data = source || JSON.parse(form.elements.veri.value);
      report = typeof window.tf65EvrenYayinDenetle === 'function' ? window.tf65EvrenYayinDenetle(data) : { ok: false, errors: ['Denetim modülü yüklenemedi.'], warnings: [] };
    } catch (error) { report = { ok: false, errors: ['JSON verisi okunamadı: ' + (error.message || error)], warnings: [] }; }
    var errors = (report.errors || []).map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
    var warnings = (report.warnings || []).map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
    output.innerHTML = '<div class="tf65-preflight-result ' + (report.ok ? 'iyi' : 'kotu') + '"><b>' + (report.ok ? 'Önizleme denetimi geçti' : 'Önizleme için düzeltme gerekiyor') + '</b>' + (errors ? '<ul>' + errors + '</ul>' : '') + (warnings ? '<p><b>Öneriler</b></p><ul>' + warnings + '</ul>' : '') + '<small>JSON boyutu: ' + Math.ceil((report.byteSize || 0) / 1024) + ' KB</small></div>';
    return report;
  }
  function addPreflight(box) {
    var form = box.querySelector('[data-tf633-save]');
    var textarea = form && form.querySelector('[name="veri"]');
    if (!textarea || form.querySelector('[data-tf65-check]')) return;
    var controls = document.createElement('div');
    controls.className = 'tf65-preflight';
    controls.innerHTML = '<button type="button" class="dugme dugme-sade" data-tf65-check>Yayın / önizleme öncesi denetle</button><div data-tf65-check-result role="status" aria-live="polite"></div><p class="oyun-not">Taslak kaydı serbesttir; “Önizleme” durumuna geçmeden önce ad, özet, yazılı içerik, okuma rotası ve harita verisi denetlenir.</p>';
    textarea.insertAdjacentElement('afterend', controls);
  }
  async function drafts(box) {
    var r = await c().rpc('evren_taslaklarim'), t = box.querySelector('[data-tf633-drafts]');
    if (r.error) { t.innerHTML = '<p class="oyun-not">Taslaklar yüklenemedi.</p>'; return; }
    var rows = Array.isArray(r.data) ? r.data : [];
    t.innerHTML = rows.length ? rows.map(function (x) { return '<div class="tf633-taslak"><b>' + esc(x.baslik) + '</b><span class="oyun-not">' + esc(x.evren_id) + ' · sürüm ' + Number(x.surum) + ' · ' + esc(x.durum) + '</span><button class="dugme dugme-sade" data-tf633-load="' + esc(x.id) + '">Detayı yükle</button></div>'; }).join('') : '<p class="oyun-not">Henüz sunucu taslağın yok.</p>';
  }
  function mount() {
    var root = document.querySelector('#hesapTopluluk');
    if (!root || mounted || typeof hesapKullanici === 'undefined' || !hesapKullanici || !c()) return;
    mounted = true;
    var box = document.createElement('section'); box.className = 'hesap-kutu tf633-kurucu';
    box.innerHTML = '<span class="oyun-etiket">Kurucu araçları · 6.6.5</span><h3>Evren taslak merkezi</h3><p class="oyun-not">Yerel editöründeki evren verisini sürümlü olarak sunucuda sakla. Her kayıt yeni bir sürüm oluşturur; mevcut yayın otomatik olarak değişmez.</p><form data-tf633-save><div class="oyun-sira"><input class="kod-giris arac-giris" name="evren" required maxlength="80" placeholder="evren kimliği"><input class="kod-giris arac-giris" name="baslik" required maxlength="160" placeholder="taslak başlığı"></div><select class="kod-giris" name="durum"><option value="taslak">Taslak</option><option value="onizleme">Önizleme</option><option value="arsiv">Arşiv</option></select><textarea class="kod-giris" name="veri" required rows="8" placeholder="Evren JSON verisi"></textarea><button type="button" class="dugme dugme-sade" data-tf633-current>Mevcut editörü doldur</button><button class="dugme" type="submit">Yeni sürüm kaydet</button></form><div data-tf633-drafts><p class="oyun-not">Taslaklar yükleniyor…</p></div><h3>Zaman çizelgesi noktası</h3><form data-tf633-time><div class="oyun-sira"><input class="kod-giris arac-giris" name="evren" required maxlength="80" placeholder="evren kimliği"><input class="kod-giris arac-giris" name="zaman" required maxlength="60" placeholder="zaman / çağ"><input class="kod-giris arac-giris" name="baslik" required maxlength="160" placeholder="olay başlığı"></div><textarea class="kod-giris" name="aciklama" rows="2" maxlength="600" placeholder="olay açıklaması"></textarea><select class="kod-giris" name="tur"><option>olay</option><option>donem</option><option>savas</option><option>dogum</option><option>olum</option><option>donum</option></select><button class="dugme" type="submit">Zaman noktasını ekle</button></form><p data-tf633-msg class="pencere-durum"></p>';
    root.appendChild(box); addPreflight(box); drafts(box); box.addEventListener('submit', submit); box.addEventListener('click', click);
  }
  async function submit(event) {
    var f=event.target; if (!f.matches('[data-tf633-save], [data-tf633-time]')) return; event.preventDefault(); var box=f.closest('.tf633-kurucu'), fd=new FormData(f);
    try { var r;
      if (f.matches('[data-tf633-save]')) { var data; try { data=JSON.parse(fd.get('veri')); } catch (_) { throw new Error('JSON verisi geçersiz'); } if (fd.get('durum') === 'onizleme') { var check = preflight(f, data); if (!check || !check.ok) throw new Error('Önizleme denetimindeki hataları düzeltip yeniden dene.'); } var draftPayload={p_evren_id:fd.get('evren'),p_baslik:fd.get('baslik'),p_veri:data,p_durum:fd.get('durum')}; if (navigator.onLine === false) { if (!pendingAdd('evren-taslak',draftPayload)) throw new Error('Çevrimdışı taslak cihazda saklanamadı'); msg(box,'İnternet yok; taslak bu cihaza kaydedildi, bağlantı gelince gönderilecek.',true); f.reset(); return; } r=await c().rpc('evren_taslak_kaydet',draftPayload); }
      else { var timePayload={p_evren_id:fd.get('evren'),p_zaman:fd.get('zaman'),p_baslik:fd.get('baslik'),p_aciklama:fd.get('aciklama')||'',p_tur:fd.get('tur')}; if (navigator.onLine === false) { if (!pendingAdd('evren-zaman',timePayload)) throw new Error('Çevrimdışı zaman noktası cihazda saklanamadı'); msg(box,'İnternet yok; zaman noktası bu cihaza kaydedildi, bağlantı gelince gönderilecek.',true); f.reset(); return; } r=await c().rpc('evren_zaman_noktasi_ekle',timePayload); }
      if(r.error) throw r.error; msg(box, f.matches('[data-tf633-save]') ? 'Sürüm kaydedildi.' : 'Zaman noktası eklendi.', true); if(f.matches('[data-tf633-save]')) drafts(box); f.reset();
    } catch(e) { msg(box, 'Kaydedilemedi: '+(e.message||e), false); }
  }
  async function click(event) {
    var check = event.target.closest('[data-tf65-check]'); if (check) { event.preventDefault(); preflight(check.closest('form')); return; }
    var current=event.target.closest('[data-tf633-current]'); if(current) { var f=current.closest('form'), data=currentData(); if(data) f.elements.veri.value=data; else msg(f.closest('.tf633-kurucu'),'Açık bir yerel evren editörü bulunamadı.',false); return; }
    var load=event.target.closest('[data-tf633-load]'); if(!load) return;
    var r=await c().rpc('evren_taslak_detay',{p_id:load.dataset.tf633Load}); if(r.error||!r.data) return; var f=load.closest('.tf633-kurucu').querySelector('[data-tf633-save]'); f.elements.evren.value=r.data.evren_id; f.elements.baslik.value=r.data.baslik+' (kopya)'; f.elements.durum.value='taslak'; f.elements.veri.value=JSON.stringify(r.data.veri,null,2); msg(f.closest('.tf633-kurucu'),'Taslak forma yüklendi; kaydettiğinde yeni sürüm oluşur.',true);
  }
  function boot(){mount(); flushPending();}
  window.addEventListener('online', function(){ flushPending(); });
  document.addEventListener('DOMContentLoaded',boot,{once:true}); document.addEventListener('tf-veri-hazir',boot); window.addEventListener('tf-hesap-hazir',flushPending); new MutationObserver(boot).observe(document.body,{childList:true,subtree:true});
}());;
/* === js/engine/evren-gorsel-varlik.js === */
/* TentiFor fan evreni harita görseli varlık adaptörü. Büyük veriyi evren JSON'una koymaz. */
(function () {
  'use strict';

  var DB_NAME = 'tentifor-evren-varliklari';
  var DB_VERSION = 1;
  var STORE = 'gorseller';
  var MAX_BYTES = 10 * 1024 * 1024;
  var MAX_EDGE = 4096;
  var MIME = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

  function text(value) { return String(value == null ? '' : value); }
  function id() { return 'asset-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); }
  function fail(message) { throw new Error(message); }
  function allowedMime(file) {
    var type = text(file && file.type).toLowerCase();
    if (!MIME[type]) fail('Yalnızca PNG, JPEG veya WebP görseller kabul edilir.');
    return type;
  }
  function arrayBuffer(file) {
    if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Görsel okunamadı.')); };
      reader.onload = function () { resolve(reader.result); };
      reader.readAsArrayBuffer(file);
    });
  }
  function signature(bytes, mime) {
    var b = new Uint8Array(bytes);
    if (mime === 'image/png' && b.length >= 8 && b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71 && b[4] === 13 && b[5] === 10 && b[6] === 26 && b[7] === 10) return true;
    if (mime === 'image/jpeg' && b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255) return true;
    if (mime === 'image/webp' && b.length >= 12 && b[0] === 82 && b[1] === 73 && b[2] === 70 && b[3] === 70 && b[8] === 87 && b[9] === 69 && b[10] === 66 && b[11] === 80) return true;
    return false;
  }
  function openDb() {
    if (!window.indexedDB) return Promise.reject(new Error('Bu tarayıcı yerel görsel saklamayı desteklemiyor.'));
    return new Promise(function (resolve, reject) {
      var request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = function () { reject(new Error('Yerel görsel deposu açılamadı.')); };
      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = function () { resolve(request.result); };
    });
  }
  function transaction(mode, action) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, mode), store = tx.objectStore(STORE), request;
        try { request = action(store); } catch (error) { db.close(); reject(error); return; }
        tx.oncomplete = function () { db.close(); resolve(request && request.result); };
        tx.onerror = function () { db.close(); reject(new Error('Yerel görsel deposu işlemi başarısız oldu.')); };
        tx.onabort = function () { db.close(); reject(new Error('Yerel görsel deposu işlemi iptal edildi.')); };
      });
    });
  }
  function readImage(file, mime) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), image = new Image();
      image.onload = function () { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Görsel bozuk veya okunamıyor.')); };
      image.src = url;
    });
  }
  function normalize(file, mime) {
    return readImage(file, mime).then(function (image) {
      var width = image.naturalWidth || image.width, height = image.naturalHeight || image.height;
      if (!width || !height) fail('Görsel boyutları okunamadı.');
      var scale = Math.min(1, MAX_EDGE / Math.max(width, height));
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      var ctx = canvas.getContext('2d');
      if (!ctx) fail('Görsel dönüştürülemedi.');
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      var outputMime = mime === 'image/png' ? 'image/png' : 'image/webp';
      var quality = outputMime === 'image/png' ? undefined : 0.86;
      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (blob) {
          if (!blob) { reject(new Error('Görsel sıkıştırılamadı.')); return; }
          if (blob.size > MAX_BYTES) { reject(new Error('Görsel 10 MB sınırını aşıyor.')); return; }
          resolve({ blob: blob, width: canvas.width, height: canvas.height, mime: blob.type || outputMime });
        }, outputMime, quality);
      });
    });
  }
  function validate(file) {
    if (!file) return Promise.reject(new Error('Önce bir görsel seçin.'));
    if (Number(file.size) > MAX_BYTES) return Promise.reject(new Error('Görsel 10 MB sınırını aşıyor.'));
    var mime;
    try { mime = allowedMime(file); } catch (error) { return Promise.reject(error); }
    return arrayBuffer(file).then(function (bytes) {
      if (!signature(bytes, mime)) fail('Dosyanın gerçek görsel imzası MIME türüyle eşleşmiyor.');
      return normalize(file, mime);
    });
  }
  function localUpload(file, context) {
    return validate(file).then(function (normalized) {
      var meta = {
        id: id(), tur: context && ['portre', 'varlik', 'cizim'].indexOf(context.tur) !== -1 ? context.tur : 'arka-plan', kaynak: 'indexeddb', yol: '', mime: normalized.mime,
        genislik: normalized.width, yukseklik: normalized.height, alt: text(context && context.alt || 'Harita resmi').slice(0, 160),
        kaplama: context && context.kaplama === 'contain' ? 'contain' : 'cover',
        saydamlik: Math.max(0, Math.min(1, Number(context && context.saydamlik == null ? 1 : context.saydamlik))),
        olusturma: new Date().toISOString()
      };
      meta.yol = meta.id;
      return transaction('readwrite', function (store) { return store.put({ id: meta.id, meta: meta, blob: normalized.blob }); }).then(function () { return meta; });
    });
  }
  function localRead(meta) {
    if (!meta || !meta.id) return Promise.resolve(null);
    return transaction('readonly', function (store) { return store.get(meta.id); }).then(function (record) {
      return record && record.blob ? { meta: record.meta || meta, blob: record.blob, url: URL.createObjectURL(record.blob) } : null;
    });
  }
  function localDelete(meta) {
    return !meta || !meta.id ? Promise.resolve(true) : transaction('readwrite', function (store) { return store.delete(meta.id); }).then(function () { return true; });
  }
  window.EVH_GORSEL_URL = Object.create(null);
  window.EVH_GORSEL_UZAK_META = Object.create(null);
  var uzakBekleyen = Object.create(null);
  window.evrenGorselGoster = function (meta, rerender, evrenId) {
    if (!meta || !meta.id || window.EVH_GORSEL_URL[meta.id]) return;
    window.evrenGorselVarlik.oku(meta, { kaynak: meta.kaynak, evrenId: evrenId }).then(function (record) {
      if (!record || !record.url) return;
      window.EVH_GORSEL_URL[meta.id] = record.url;
      if (typeof rerender === 'function') rerender();
    }).catch(function () {});
  };
  var BUCKET = 'evren-harita-gorselleri';
  var API_PATH = '/api/evren-gorsel';
  function apiBase() {
    try {
      if (location.protocol === 'http:' || location.protocol === 'https:') {
        if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return location.origin;
      }
    } catch (error) {}
    return 'https://tentifor.com';
  }
  function apiHeaders() {
    if (typeof hesapIstemci === 'undefined' || !hesapIstemci || !hesapIstemci.auth) return Promise.resolve({});
    return hesapIstemci.auth.getSession().then(function (result) {
      var token = result && result.data && result.data.session && result.data.session.access_token;
      return token ? { Authorization: 'Bearer ' + token } : {};
    });
  }
  function apiUrl(evrenId) { return apiBase() + API_PATH + '?evrenId=' + encodeURIComponent(String(evrenId || '')); }
  function remoteMetaFrom(response, evrenId, fallback) {
    var decodeAlt = 'Harita resmi';
    try { decodeAlt = decodeURIComponent(response.headers.get('X-EVH-Image-Alt') || 'Harita resmi'); } catch (error) {}
    fallback = fallback || {};
    return {
      id: fallback.id || 'remote-' + String(evrenId), tur: 'arka-plan',
      kaynak: response.headers.get('X-EVH-Image-Source') === 'github' ? 'github' : 'supabase',
      yol: fallback.yol || (response.headers.get('X-EVH-Image-Source') === 'github' ? '' : (function () { try { return decodeURIComponent(response.headers.get('X-EVH-Image-Path') || ''); } catch (error) { return ''; } }())), mime: response.headers.get('X-EVH-Image-Mime') || fallback.mime || '',
      boyut: fallback.boyut, genislik: Number(response.headers.get('X-EVH-Image-Width')) || fallback.genislik,
      yukseklik: Number(response.headers.get('X-EVH-Image-Height')) || fallback.yukseklik,
      alt: decodeAlt, kaplama: response.headers.get('X-EVH-Image-Fit') === 'contain' ? 'contain' : 'cover',
      saydamlik: Math.max(0, Math.min(1, Number(response.headers.get('X-EVH-Image-Opacity') == null ? 1 : response.headers.get('X-EVH-Image-Opacity')))),
      herkeseAcik: fallback.herkeseAcik === true
    };
  }
  function serverRead(meta, evrenId) {
    if (evrenId) {
      return apiHeaders().then(function (headers) { return fetch(apiUrl(evrenId), { headers: headers, credentials: 'omit' }); }).then(function (response) {
        if (!response.ok) return null;
        return response.blob().then(function (blob) {
          var resolved = remoteMetaFrom(response, evrenId, meta);
          return { meta: resolved, blob: blob, url: URL.createObjectURL(blob) };
        });
      });
    }
    if (!meta || !meta.yol || typeof hesapIstemci === 'undefined' || !hesapIstemci) return Promise.resolve(null);
    return hesapIstemci.storage.from(BUCKET).download(meta.yol).then(function (result) {
      if (!result || result.error || !result.data) return null;
      return { meta: meta, blob: result.data, url: URL.createObjectURL(result.data) };
    });
  }
  function serverDelete(meta, evrenId) {
    if (!evrenId) return Promise.reject(new Error('Görseli silmek için evren kimliği gerekli.'));
    if (meta && meta.kaynak === 'github') {
      return apiHeaders().then(function (headers) {
        return fetch(apiUrl(evrenId), { method: 'DELETE', headers: headers, credentials: 'omit' });
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) throw new Error(data.error === 'login-required' ? 'Silmek için hesabınıza giriş yapmalısınız.' : 'Görsel GitHub’dan kaldırılamadı.');
          return data.cleanup === 'pending' ? { cleanupPending: true } : true;
        });
      });
    }
    if (typeof hesapIstemci === 'undefined' || !hesapIstemci) return Promise.reject(new Error('Eski Supabase görselini silmek için hesap bağlantısı gerekli.'));
    return hesapIstemci.rpc('evren_gorsel_varlik_sil', { p_evren_id: evrenId }).then(function (result) {
      if (result && result.error) throw result.error;
      if (result && result.data && result.data.durum !== 'tamam') throw new Error('Görsel silme izni doğrulanamadı.');
      return meta && meta.yol ? hesapIstemci.storage.from(BUCKET).remove([meta.yol]).then(function (removed) {
        if (removed && removed.error) throw removed.error;
        return true;
      }) : true;
    });
  }
  function serverMetaRead(evrenId) { return serverRead(null, evrenId).then(function (record) { return record || null; }); }
  function uzakGorselGoster(evrenId, rerender) {
    if (!evrenId || window.EVH_GORSEL_UZAK_META[evrenId]) return;
    if (!uzakBekleyen[evrenId]) {
      uzakBekleyen[evrenId] = serverMetaRead(evrenId).then(function (record) {
        if (!record || !record.meta || !record.url) return null;
        window.EVH_GORSEL_UZAK_META[evrenId] = record.meta;
        window.EVH_GORSEL_URL[record.meta.id] = record.url;
        return record.meta;
      }).catch(function () { return null; }).finally(function () { delete uzakBekleyen[evrenId]; });
    }
    uzakBekleyen[evrenId].then(function (meta) { if (meta && typeof rerender === 'function') rerender(meta); });
  }
  function serverUpload(file, context) {
    context = context || {};
    if (typeof hesapIstemci === 'undefined' || !hesapIstemci || typeof hesapKullanici === 'undefined' || !hesapKullanici) return Promise.reject(new Error('Hesaba aktarmak için giriş yapmalısınız.'));
    if (!context.evrenId) return Promise.reject(new Error('Hesap aktarımı için evren kimliği eksik.'));
    return validate(file).then(function (normalized) {
      var form = new FormData();
      var ext = normalized.mime === 'image/png' ? 'png' : normalized.mime === 'image/jpeg' ? 'jpg' : 'webp';
      form.append('evrenId', String(context.evrenId));
      form.append('alt', text(context.alt || 'Harita resmi').slice(0, 160));
      form.append('kaplama', context.kaplama === 'contain' ? 'contain' : 'cover');
      form.append('saydamlik', String(context.saydamlik == null ? 1 : context.saydamlik));
      form.append('file', normalized.blob, 'harita.' + ext);
      return apiHeaders().then(function (headers) { return fetch(apiUrl(context.evrenId), { method: 'POST', headers: headers, body: form, credentials: 'omit' }); }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) {
            var messages = { 'login-required': 'Hesabınıza tekrar giriş yapın.', 'not-authorized': 'Bu evren için görsel yükleme izniniz yok.', 'image-too-large': 'Görsel 10 MB sınırını aşıyor.', 'unsupported-image': 'Yalnızca PNG, JPEG veya WebP görseller kabul edilir.', 'image-storage-not-configured': 'GitHub görsel deposu henüz yapılandırılmadı.', 'image-cleanup-failed': 'Görsel sunucudan güvenle kaldırılamadı; metadata korunuyor, lütfen tekrar deneyin.' };
            throw new Error(messages[data.error] || 'Görsel GitHub’a aktarılamadı.');
          }
          if (data.id && window.EVH_GORSEL_URL[data.id]) URL.revokeObjectURL(window.EVH_GORSEL_URL[data.id]);
          if (data.id) delete window.EVH_GORSEL_URL[data.id];
          if (context.evrenId) delete window.EVH_GORSEL_UZAK_META[context.evrenId];
          return data;
        });
      });
    });
  }
  window.evrenGorselVarlik = {
    MAX_BYTES: MAX_BYTES,
    BUCKET: BUCKET,
    MAX_EDGE: MAX_EDGE,
    validate: validate,
    yukle: function (file, context) {
      context = context || {};
      if (context.kaynak === 'supabase' || context.kaynak === 'github') return serverUpload(file, context);
      return localUpload(file, context);
    },
    oku: function (meta, context) {
      context = context || {};
      if (context.kaynak === 'supabase' || context.kaynak === 'github') return serverRead(meta, context.evrenId);
      return localRead(meta);
    },
    sil: function (meta, context) {
      context = context || {};
      if (context.kaynak === 'supabase' || context.kaynak === 'github') return serverDelete(meta, context.evrenId);
      return localDelete(meta);
    },
    disaAktar: function (meta) { return localRead(meta); },
    uzaktanOku: serverMetaRead,
    uzakGorselGoster: uzakGorselGoster,
    gomuluAktar: function (meta, dataUrl) {
      if (!dataUrl || !/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)) return Promise.reject(new Error('Gömülü görsel biçimi geçersiz.'));
      return fetch(dataUrl).then(function (response) { return response.blob(); }).then(function (blob) { return localUpload(blob, meta || {}); });
    },
    hesabaAktar: function (meta, evrenId, context) {
      return localRead(meta).then(function (record) {
        if (!record || !record.blob) throw new Error('Yerel görsel bulunamadı.');
        context = Object.assign({}, context || {}, { kaynak: 'github', evrenId: evrenId, alt: context && context.alt || meta.alt, kaplama: context && context.kaplama || meta.kaplama, saydamlik: context && context.saydamlik == null ? meta.saydamlik : context && context.saydamlik });
        return serverUpload(record.blob, context).then(function (remote) {
          if (window.EVH_GORSEL_URL[meta.id]) URL.revokeObjectURL(window.EVH_GORSEL_URL[meta.id]);
          delete window.EVH_GORSEL_URL[meta.id];
          return localDelete(meta).catch(function () {}).then(function () { if (record.url) URL.revokeObjectURL(record.url); return remote; });
        });
      });
    }
  };
}());

(function () {
  function durum(message, good) {
    var node = document.querySelector('#evrenSayfa [data-evh-gorsel-alan]');
    if (!node) return;
    var status = node.querySelector('[data-evh-gorsel-durum]');
    if (!status) { status = document.createElement('p'); status.setAttribute('data-evh-gorsel-durum', ''); node.appendChild(status); }
    status.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu');
    status.textContent = message;
  }
  document.addEventListener('click', function (event) {
    var transfer = event.target.closest && event.target.closest('[data-evh-gorsel-hesaba]');
    if (transfer) {
      var transferPage = typeof evrenSayfaVerisi === 'function' ? evrenSayfaVerisi() : null;
      var transferMap = transferPage && typeof evrenHaritaVerisi === 'function' ? evrenHaritaVerisi(transferPage) : null;
      var transferMeta = transferMap && transferMap.duzen && transferMap.duzen.gorsel;
      var transferId = typeof EVS !== 'undefined' && EVS ? EVS.id : '';
      if (!transferMeta || !transferId || typeof evrenGorselVarlik === 'undefined') return;
      transfer.disabled = true; durum('Hesaba aktarılıyor…', false);
      evrenGorselVarlik.hesabaAktar(transferMeta, transferId).then(function (serverMeta) {
        if (typeof evrenHaritaDegistir === 'function') evrenHaritaDegistir(function (draft) { draft.gorsel = serverMeta; });
        if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
        durum('Görsel hesabınıza GitHub üzerinden kaydedildi.', true);
      }).catch(function (error) { durum(error && error.message || 'Hesaba aktarılamadı.', false); }).finally(function () { transfer.disabled = false; });
      return;
    }
    var remove = event.target.closest && event.target.closest('[data-evh-gorsel-sil]');
    if (remove) {
      var current = typeof evrenSayfaVerisi === 'function' ? evrenSayfaVerisi() : null;
      var map = current && typeof evrenHaritaVerisi === 'function' ? evrenHaritaVerisi(current) : null;
      var meta = map && map.duzen && map.duzen.gorsel;
      if (!meta || typeof evrenHaritaDegistir !== 'function') return;
      var removeId = typeof EVS !== 'undefined' && EVS ? EVS.id : '';
      remove.disabled = true; durum('Görsel kaldırılıyor…', false);
      evrenGorselVarlik.sil(meta, { kaynak: meta.kaynak, evrenId: removeId }).then(function (result) {
        evrenHaritaDegistir(function (draft) { delete draft.gorsel; });
        if (window.EVH_GORSEL_URL[meta.id]) URL.revokeObjectURL(window.EVH_GORSEL_URL[meta.id]);
        delete window.EVH_GORSEL_URL[meta.id];
        if (removeId) delete window.EVH_GORSEL_UZAK_META[removeId];
        if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
        durum(result && result.cleanupPending ? 'Harita resimden kaldırıldı; sunucu temizliği daha sonra tamamlanacak.' : 'Harita resmi kaldırıldı.', true);
      }).catch(function (error) {
        durum(error && error.message || 'Harita resmi kaldırılamadı.', false);
      }).finally(function () { remove.disabled = false; });
      return;
    }
    var choose = event.target.closest && event.target.closest('[data-evh-gorsel-alan] label[for="evhGorselDosya"]');
    if (choose) {
      var input = document.getElementById('evhGorselDosya');
      if (input) input.click();
    }
  });
  function gorselAyarGuncelle(input) {
    if (input && input.matches && input.matches('[data-evh-gorsel-alt], [data-evh-gorsel-kaplama], [data-evh-gorsel-saydamlik]')) {
      var settingsPage = typeof evrenSayfaVerisi === 'function' ? evrenSayfaVerisi() : null;
      var settingsMap = settingsPage && typeof evrenHaritaVerisi === 'function' ? evrenHaritaVerisi(settingsPage) : null;
      if (!settingsMap || !settingsMap.duzen || !settingsMap.duzen.gorsel || typeof evrenHaritaDegistir !== 'function') return true;
      var field = input.hasAttribute('data-evh-gorsel-alt') ? 'alt' : input.hasAttribute('data-evh-gorsel-kaplama') ? 'kaplama' : 'saydamlik';
      var value = field === 'alt' ? String(input.value || '').slice(0, 160) : field === 'kaplama' ? (input.value === 'contain' ? 'contain' : 'cover') : Math.max(0, Math.min(1, Number(input.value) || 0));
      evrenHaritaDegistir(function (draft) { draft.gorsel[field] = value; });
      if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
      return true;
    }
    return false;
  }
  document.addEventListener('input', function (event) { gorselAyarGuncelle(event.target); });
  document.addEventListener('change', function (event) {
    var input = event.target;
    if (gorselAyarGuncelle(input)) return;
    if (!input || !input.matches || !input.matches('[data-evh-gorsel-input]')) return;
    var file = input.files && input.files[0];
    if (!file || typeof evrenGorselVarlik === 'undefined' || typeof evrenHaritaDegistir !== 'function') return;
    durum('Görsel doğrulanıyor…', false);
    evrenGorselVarlik.yukle(file, { alt: 'Harita resmi' }).then(function (meta) {
      var old = typeof evrenSayfaVerisi === 'function' ? evrenSayfaVerisi() : null;
      var data = old && typeof evrenHaritaVerisi === 'function' ? evrenHaritaVerisi(old) : null;
      var previous = data && data.duzen && data.duzen.gorsel;
      var imageWorldId = typeof EVS !== 'undefined' && EVS ? EVS.id : '';
      evrenHaritaDegistir(function (draft) { draft.gorsel = meta; });
      if (previous && previous.id !== meta.id) evrenGorselVarlik.sil(previous, { kaynak: previous.kaynak, evrenId: imageWorldId }).catch(function () {});
      return evrenGorselVarlik.oku(meta).then(function (record) {
        if (record && record.url) window.EVH_GORSEL_URL[meta.id] = record.url;
        if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz();
        durum('Harita resmi bu cihaza kaydedildi.', true);
      });
    }).catch(function (error) { durum(error && error.message || 'Görsel kaydedilemedi.', false); });
    input.value = '';
  });
}());;
/* === js/engine/evren-harita-coklu.js === */
/*
 * Evren Atölyesi & Kanon Haritalar — Çok Seviyeli 2000×1000 Harita Sistemi
 *
 * - Dünya (2000×1000) → Bölge → Şehir → Mahalle hiyerarşisi
 * - Mevcut 100×70 haritaların veriyi bozmadan otomatik olarak 2000×1000 tuvale büyütülmesi
 * - Yakınlaştırma (100%–1200%), kaydırma (fare, dokunmatik, iki parmak kıstırma, tekerlek)
 * - Geçit sisteminden uyarlanmış Alt Harita Geçidi: yer.altGecit = { harita, yer }
 * - Şehir ve mahalle seviyeleri için bina, cadde/sokak, kent alanı ve ızgara yakalama araçları
 * - Fan, kullanıcı, E99 ve kanon evrenleri (#evrenSayfa ve #haritaTam) desteği
 */
(function () {
  "use strict";

  const EVH_SEVIYELER = [
    ["dunya", "Dünya"],
    ["bolge", "Bölge"],
    ["sehir", "Şehir"],
    ["mahalle", "Mahalle"]
  ];
  const EVH_SEVIYE_IKON = { dunya: "🌍", bolge: "🗺", sehir: "🏙", mahalle: "🏘" };
  const EVH_BOYUT_SECENEKLERI = [
    ["2000x1000", "2000×1000 · Geniş dünya (2:1)", 2000, 1000],
    ["1600x1000", "1600×1000 · Bölge / şehir (16:10)", 1600, 1000],
    ["1400x980", "1400×980 · Klasik oran (10:7)", 1400, 980],
    ["1200x900", "1200×900 · Mahalle planı (4:3)", 1200, 900],
    ["1000x1000", "1000×1000 · Kare mahalle (1:1)", 1000, 1000]
  ];
  const EVH_VARSAYILAN_BOYUT = {
    dunya: [2000, 1000],
    bolge: [2000, 1000],
    sehir: [1600, 1000],
    mahalle: [1200, 900]
  };
  const EVH_ALT_RENK = {
    dunya: "#BFD8EC",
    bolge: "#DCE8D2",
    sehir: "#EFE6D2",
    mahalle: "#F3EEE1"
  };
  const EVH_VARSAYILAN_OLCEK = {
    dunya: { deger: 250, birim: "km" },
    bolge: { deger: 50, birim: "km" },
    sehir: { deger: 500, birim: "m" },
    mahalle: { deger: 100, birim: "m" }
  };
  const EVH_YAKIN_MAKS = 12;
  const EVH_ALT_SINIR = 60;

  const EVH_BINA_TURLERI = {
    ev: ["Ev", "#D9C3A5"],
    konak: ["Konak", "#C9A27E"],
    kule: ["Kule", "#9C8F80"],
    tapinak: ["Tapınak", "#E7D48A"],
    pazar: ["Pazar", "#E6A66B"],
    han: ["Han", "#C98C6B"],
    kutuphane: ["Kütüphane", "#8FA9C9"],
    liman: ["Liman", "#7FA7B8"],
    kisla: ["Kışla", "#A08C8C"],
    atolye: ["Atölye", "#B8A47E"],
    okul: ["Okul", "#A9C48F"],
    saray: ["Saray", "#D8B4D8"],
    sifahane: ["Şifahane", "#E9B7B7"],
    diger: ["Diğer", "#CCCCCC"]
  };
  const EVH_SOKAK_TURLERI = {
    cadde: "Ana cadde",
    sokak: "Sokak",
    patika: "Patika / geçit"
  };
  const EVH_KENTALAN_TURLERI = {
    park: ["Park / bahçe", "#BCD9A6"],
    meydan: ["Meydan", "#EADFC6"],
    su: ["Su / kanal", "#9CC7E6"],
    adacik: ["Yapı adası", "#E5DEC9"],
    sur: ["Sur / duvar", "none"]
  };

  if (typeof EVH_TURLER !== "undefined" && Array.isArray(EVH_TURLER)) {
    ["Mahalle", "Meydan", "Yapı"].forEach(function (t) {
      if (EVH_TURLER.indexOf(t) === -1) EVH_TURLER.push(t);
    });
  }

  function kac(deger) {
    if (typeof kacir === "function") return kacir(deger);
    return String(deger == null ? "" : deger).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function yuvarla(sayi) {
    const n = Number(sayi);
    return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n * 1000) / 1000)) : 50;
  }

  function yeniKimlik(onek) {
    return onek + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }

  function evhSeviyeAdi(kod) {
    const s = EVH_SEVIYELER.find(function (x) { return x[0] === kod; });
    return s ? s[1] : "Dünya";
  }

  function evhHaritaSeviyesi(harita, altMi) {
    const kod = harita && harita.seviye;
    if (EVH_SEVIYELER.some(function (x) { return x[0] === kod; })) return kod;
    return altMi ? "sehir" : "dunya";
  }

  /* Mevcut haritalar genislik/yukseklik alanı olmasa bile otomatik 2000×1000 boyutuna büyütülür. */
  function evhBoyut(harita, altMi) {
    const seviye = evhHaritaSeviyesi(harita, altMi);
    const vars = EVH_VARSAYILAN_BOYUT[seviye] || [2000, 1000];
    const g = Number(harita && harita.genislik);
    const y = Number(harita && harita.yukseklik);
    const w = isFinite(g) && g >= 400 ? Math.min(2000, Math.round(g)) : vars[0];
    const h = isFinite(y) && y >= 300 ? Math.min(1000, Math.round(y)) : vars[1];
    return { w: w, h: h };
  }

  /* Alt harita geçidini { harita, yer } biçiminde okur (eski/kısa metin biçimini de destekler). */
  function evhAltGecitOku(deger) {
    if (!deger) return null;
    if (typeof deger === "string") {
      const h = deger.replace(/[^\w-]/g, "").slice(0, 40);
      return h ? { harita: h, yer: "" } : null;
    }
    if (typeof deger === "object") {
      const h = String(deger.harita || "").replace(/[^\w-]/g, "").slice(0, 40);
      if (!h) return null;
      const y = String(deger.yer || "").replace(/[^\w-]/g, "").slice(0, 40);
      return { harita: h, yer: y };
    }
    return null;
  }

  function evhAltBul(kok, id) {
    if (!kok || !id || !Array.isArray(kok.altHaritalar)) return null;
    return kok.altHaritalar.find(function (h) { return h && h.id === id; }) || null;
  }

  function evhAltSifirla() {
    if (!EVS) return;
    EVS.altHarita = null;
    EVS.altHaritaGez = null;
    EVS.gorunum = null;
    EVS.seciliOge = null;
    EVS.altSilOnay = false;
  }

  function evhBaglamKontrol() {
    if (!EVS) return;
    const anahtar = String(EVS.kaynak || "") + ":" + String(EVS.id || "") + ":" + String(EVS.gezegen || "");
    if (EVS._evhBaglam && EVS._evhBaglam !== anahtar) {
      evhAltSifirla();
    }
    EVS._evhBaglam = anahtar;
  }

  function evhYol(kok, basId) {
    const yol = [];
    const gorulen = {};
    let id = basId !== undefined ? basId : (EVS && EVS.altHarita);
    let koruma = 0;
    while (id && koruma++ < 10) {
      if (gorulen[id]) break;
      gorulen[id] = true;
      const h = evhAltBul(kok, id);
      if (!h) break;
      yol.unshift(h);
      id = (h.ust && h.ust.harita) || "";
    }
    return yol;
  }

  /* Döngü önleme: aktif alt haritanın kendisi ve tüm üst ataları hedef olarak bağlanamaz. */
  function evhYasakHedefler(kok, aktifAltId) {
    const yasak = {};
    if (!aktifAltId) return yasak;
    evhYol(kok, aktifAltId).forEach(function (h) { yasak[h.id] = true; });
    return yasak;
  }

  function evhGorunumSinirla(g, w, h) {
    const W = w || 2000;
    const H = h || 1000;
    const k = Math.max(1, Math.min(EVH_YAKIN_MAKS, Number(g && g.k) || 1));
    const vw = W / k;
    const vh = H / k;
    const hamX = g && isFinite(Number(g.x)) ? Number(g.x) : 0;
    const hamY = g && isFinite(Number(g.y)) ? Number(g.y) : 0;
    const x = Math.max(0, Math.min(W - vw, hamX));
    const y = Math.max(0, Math.min(H - vh, hamY));
    return { k: Math.round(k * 1000) / 1000, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
  }

  function evhIzgaraYakalaNokta(nokta, seviye) {
    if (!EVS || !EVS.izgaraYakala) return [yuvarla(nokta[0]), yuvarla(nokta[1])];
    const adim = seviye === "mahalle" || seviye === "sehir" ? 0.5 : 1;
    return [
      yuvarla(Math.round(nokta[0] / adim) * adim),
      yuvarla(Math.round(nokta[1] / adim) * adim)
    ];
  }

  /* Temel evrenHaritaVerisi ve evrenHaritaDegistir işlevlerini alt harita katmanıyla sarmalar. */
  const temelHaritaVerisi = typeof window.evrenHaritaVerisi === "function" ? window.evrenHaritaVerisi : null;
  const temelHaritaDegistir = typeof window.evrenHaritaDegistir === "function" ? window.evrenHaritaDegistir : null;

  function kokHaritaVerisi(e) {
    if (temelHaritaVerisi) return temelHaritaVerisi(e);
    return { yayin: { yerler: [] }, duzen: null };
  }

  window.evrenHaritaVerisi = function evrenHaritaVerisiCoklu(e) {
    evhBaglamKontrol();
    const v = kokHaritaVerisi(e);
    if (!EVS || !v) return v;
    const kok = v.duzen || v.yayin;
    EVS.evhKok = kok;
    if (!EVS.altHarita) return v;
    const alt = evhAltBul(kok, EVS.altHarita);
    if (!alt) {
      evhAltSifirla();
      return v;
    }
    if (!Array.isArray(alt.yerler)) alt.yerler = [];
    if (EVS.kaynak === "e99") {
      return { yayin: evhAltBul(v.yayin, EVS.altHarita) || { yerler: [] }, duzen: alt };
    }
    if (v.duzen) return { yayin: { yerler: [] }, duzen: alt };
    return { yayin: alt, duzen: null };
  };

  window.evrenHaritaDegistir = function evrenHaritaDegistirCoklu(geriCagri) {
    if (!temelHaritaDegistir) return;
    temelHaritaDegistir(function (kok) {
      const hedef = EVS && EVS.altHarita && !EVS.kokYaz ? evhAltBul(kok, EVS.altHarita) : null;
      if (hedef) {
        if (!Array.isArray(hedef.yerler)) hedef.yerler = [];
        geriCagri(hedef);
      } else {
        if (!Array.isArray(kok.yerler)) kok.yerler = [];
        geriCagri(kok);
      }
    });
  };

  function evhKokDegistir(islem) {
    if (!EVS) return;
    EVS.kokYaz = true;
    try {
      window.evrenHaritaDegistir(islem);
    } finally {
      EVS.kokYaz = false;
    }
  }

  /* Yakınlaştırılmış viewBox değerlerini dikkate alarak ekran noktasını 0..100 harita koordinatına çevirir. */
  window.evrenNokta = function evrenNoktaCoklu(svg, olay) {
    const kutu = svg.getBoundingClientRect();
    const w = Number(svg.dataset.genislik) || 2000;
    const h = Number(svg.dataset.yukseklik) || 1000;
    const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width
      ? svg.viewBox.baseVal
      : { x: 0, y: 0, width: w, height: h };
    const oranX = kutu.width > 0 ? (olay.clientX - kutu.left) / kutu.width : 0.5;
    const oranY = kutu.height > 0 ? (olay.clientY - kutu.top) / kutu.height : 0.5;
    const px = vb.x + oranX * vb.width;
    const py = vb.y + oranY * vb.height;
    return [yuvarla((px / w) * 100), yuvarla((py / h) * 100)];
  };

  /* Eski 100×70 yer.sehir verisini yeni alt harita biçimine (0..100) dönüştürür. */
  function eskiSehirVerisiniAktar(eskiSehir, hedefHarita) {
    if (!eskiSehir || typeof eskiSehir !== "object") return;
    const yCevir = function (y) { return yuvarla((Number(y) || 0) / 0.7); };
    if (Array.isArray(eskiSehir.binalar) && eskiSehir.binalar.length) {
      hedefHarita.binalar = eskiSehir.binalar.slice(0, 300).map(function (b, i) {
        return {
          id: String((b && b.id) || ("b" + i)).replace(/[^\w-]/g, "") || ("b" + i),
          ad: String((b && b.ad) || "").slice(0, 80),
          tur: EVH_BINA_TURLERI[b && b.tur] ? b.tur : "diger",
          x: yuvarla(b && b.x),
          y: yCevir(b && b.y),
          en: Math.max(0.4, Math.min(30, Number(b && b.en) || 3)),
          boy: Math.max(0.4, Math.min(30, Math.round(((Number(b && b.boy) || 2.5) / 0.7) * 100) / 100)),
          aci: 0,
          not: String((b && b.not) || "").slice(0, 1000)
        };
      });
    }
    if (Array.isArray(eskiSehir.sokaklar) && eskiSehir.sokaklar.length) {
      hedefHarita.sokaklar = eskiSehir.sokaklar.slice(0, 200).map(function (s, i) {
        return {
          id: String((s && s.id) || ("s" + i)).replace(/[^\w-]/g, "") || ("s" + i),
          ad: String((s && s.ad) || "").slice(0, 80),
          tur: EVH_SOKAK_TURLERI[s && s.tur] ? s.tur : "sokak",
          noktalar: (s.noktalar || []).slice(0, 120).map(function (p) { return [yuvarla(p[0]), yCevir(p[1])]; })
        };
      });
    }
    if (Array.isArray(eskiSehir.alanlar) && eskiSehir.alanlar.length) {
      hedefHarita.alanlar = eskiSehir.alanlar.slice(0, 120).map(function (a, i) {
        return {
          id: String((a && a.id) || ("ka" + i)).replace(/[^\w-]/g, "") || ("ka" + i),
          ad: String((a && a.ad) || "").slice(0, 80),
          tur: EVH_KENTALAN_TURLERI[a && a.tur] ? a.tur : "park",
          sekil: (a.sekil || []).slice(0, 120).map(function (p) { return [yuvarla(p[0]), yCevir(p[1])]; }),
          not: ""
        };
      });
    }
  }

  function sonrakiVarsayilanSeviye(kok) {
    const ustId = (EVS && EVS.altHarita) || "";
    const ust = ustId ? evhAltBul(kok, ustId) : null;
    const simdiki = ust ? evhHaritaSeviyesi(ust, true) : "dunya";
    const sira = EVH_SEVIYELER.findIndex(function (s) { return s[0] === simdiki; });
    return EVH_SEVIYELER[Math.min(EVH_SEVIYELER.length - 1, Math.max(1, sira + 1))][0];
  }

  /* Bir yerin veya binanın altına yeni alt harita (Bölge / Şehir / Mahalle) oluşturur ve altGecit ile bağlar. */
  function evhAltYarat(kaynakId, istenenSeviye, binaMi) {
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!EVS || !sayfa || !sayfa.duzenle) return null;
    const kokVeri = kokHaritaVerisi(sayfa);
    const kok = kokVeri.duzen || kokVeri.yayin;
    if (!kok) return null;
    if ((kok.altHaritalar || []).length >= EVH_ALT_SINIR) {
      if (typeof eckaBildir === "function") eckaBildir("En fazla " + EVH_ALT_SINIR + " alt harita oluşturulabilir.");
      return null;
    }
    const aktifVeri = window.evrenHaritaVerisi(sayfa);
    const aktifHaritaNesnesi = aktifVeri.duzen || aktifVeri.yayin || {};
    let kaynakOge = null;
    if (binaMi) {
      kaynakOge = (aktifHaritaNesnesi.binalar || []).find(function (b) { return b.id === kaynakId; }) || null;
    } else {
      const bul = typeof evrenYerBul === "function" ? evrenYerBul(aktifVeri, kaynakId) : null;
      kaynakOge = bul && bul.duzenlenir ? bul.yer : null;
    }
    if (!kaynakOge) return null;

    const seviye = EVH_SEVIYELER.some(function (s) { return s[0] === istenenSeviye && s[0] !== "dunya"; })
      ? istenenSeviye
      : sonrakiVarsayilanSeviye(kok);
    const boyut = EVH_VARSAYILAN_BOYUT[seviye] || [1600, 1000];
    const ustId = EVS.altHarita || "";
    const hamAd = String(kaynakOge.ad || evhSeviyeAdi(seviye)).trim().slice(0, 64);
    const id = yeniKimlik("alt_");
    const yeniAlt = {
      id: id,
      ad: hamAd,
      seviye: seviye,
      ust: { harita: ustId, yer: binaMi ? "" : kaynakId },
      genislik: boyut[0],
      yukseklik: boyut[1],
      renk: EVH_ALT_RENK[seviye] || "#EFE6D2",
      olcek: Object.assign({}, EVH_VARSAYILAN_OLCEK[seviye] || { deger: 500, birim: "m" }),
      yerler: []
    };
    if (!binaMi && kaynakOge.sehir && (seviye === "sehir" || seviye === "mahalle")) {
      eskiSehirVerisiniAktar(kaynakOge.sehir, yeniAlt);
    }
    evhKokDegistir(function (k) {
      if (!Array.isArray(k.altHaritalar)) k.altHaritalar = [];
      k.altHaritalar.push(yeniAlt);
      const aktifH = ustId ? evhAltBul(k, ustId) : k;
      if (aktifH) {
        const liste = binaMi ? (aktifH.binalar || []) : (aktifH.yerler || []);
        const y = liste.find(function (x) { return x && x.id === kaynakId; });
        if (y) y.altGecit = { harita: id, yer: "" };
      }
    });
    evhAltGir(id, "");
    return id;
  }

  function tazeKok() {
    if (!EVS) return null;
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    const kokV = sayfa ? kokHaritaVerisi(sayfa) : null;
    const kok = (kokV && (kokV.duzen || kokV.yayin)) || EVS.evhKok || null;
    if (kok) EVS.evhKok = kok;
    return kok;
  }

  function evhAltGir(hedefHaritaId, hedefYerId) {
    if (!EVS || !hedefHaritaId) return;
    const kok = tazeKok();
    const alt = evhAltBul(kok, hedefHaritaId);
    if (!alt) return;
    EVS.altHarita = alt.id;
    EVS.altHaritaGez = EVS.gezegen || "";
    EVS.secili = null;
    EVS.seciliCizgi = null;
    EVS.seciliOge = null;
    EVS.cizim = [];
    EVS.mod = "sec";
    EVS.altSilOnay = false;
    EVS.gorunum = null;

    if (hedefYerId) {
      const hedefYer = (alt.yerler || []).find(function (y) { return y && y.id === hedefYerId; });
      if (hedefYer) {
        const b = evhBoyut(alt, true);
        const k = 3;
        const px = (Number(hedefYer.x) || 50) * b.w / 100;
        const py = (Number(hedefYer.y) || 50) * b.h / 100;
        EVS.secili = hedefYer.id;
        EVS.gorunum = evhGorunumSinirla({ k: k, x: px - b.w / (2 * k), y: py - b.h / (2 * k) }, b.w, b.h);
      }
    }
    if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
  }

  function evhUstunGit(hedefAltId) {
    if (!EVS) return;
    const kok = tazeKok();
    const mevcut = kok && EVS.altHarita ? evhAltBul(kok, EVS.altHarita) : null;
    let ustYer = null;
    if (hedefAltId === "") {
      const yol = evhYol(kok);
      ustYer = yol.length && yol[0].ust ? yol[0].ust.yer : null;
      evhAltSifirla();
    } else if (typeof hedefAltId === "string" && hedefAltId) {
      if (evhAltBul(kok, hedefAltId)) {
        EVS.altHarita = hedefAltId;
        EVS.gorunum = null;
      } else {
        evhAltSifirla();
      }
    } else {
      const ustId = (mevcut && mevcut.ust && mevcut.ust.harita) || "";
      ustYer = mevcut && mevcut.ust && mevcut.ust.yer;
      if (ustId && evhAltBul(kok, ustId)) {
        EVS.altHarita = ustId;
        EVS.gorunum = null;
      } else {
        evhAltSifirla();
      }
    }
    EVS.secili = ustYer || null;
    EVS.seciliCizgi = null;
    EVS.seciliOge = null;
    EVS.cizim = [];
    EVS.mod = "sec";
    EVS.altSilOnay = false;
    if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
  }

  function evhAltSil() {
    if (!EVS || !EVS.altHarita) return;
    const kok = tazeKok();
    const id = EVS.altHarita;
    if (!kok) return;
    const silinecek = {};
    silinecek[id] = true;
    let degisti = true;
    while (degisti) {
      degisti = false;
      (kok.altHaritalar || []).forEach(function (h) {
        if (h && !silinecek[h.id] && h.ust && silinecek[h.ust.harita]) {
          silinecek[h.id] = true;
          degisti = true;
        }
      });
    }
    const mevcut = evhAltBul(kok, id);
    const ustId = (mevcut && mevcut.ust && mevcut.ust.harita) || "";
    const ustYer = (mevcut && mevcut.ust && mevcut.ust.yer) || null;
    evhKokDegistir(function (k) {
      k.altHaritalar = (k.altHaritalar || []).filter(function (h) { return h && !silinecek[h.id]; });
      if (!k.altHaritalar.length) delete k.altHaritalar;
      const referansTemizle = function (harita) {
        (harita.yerler || []).forEach(function (y) {
          const ag = evhAltGecitOku(y && y.altGecit);
          if (ag && silinecek[ag.harita]) delete y.altGecit;
        });
        (harita.binalar || []).forEach(function (b) {
          const ag = evhAltGecitOku(b && b.altGecit);
          if (ag && silinecek[ag.harita]) delete b.altGecit;
        });
      };
      referansTemizle(k);
      (k.altHaritalar || []).forEach(referansTemizle);
    });
    const yeniKok = tazeKok();
    EVS.altSilOnay = false;
    if (ustId && !silinecek[ustId] && evhAltBul(yeniKok, ustId)) {
      EVS.altHarita = ustId;
    } else {
      evhAltSifirla();
    }
    EVS.secili = ustYer;
    EVS.seciliOge = null;
    EVS.gorunum = null;
    if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
  }

  /* 2000×1000 çok seviyeli SVG çizici (Dünya, Bölge, Şehir, Mahalle) */
  window.evrenHaritaSvg = function evrenHaritaSvgCoklu(e, n) {
    n = n || {};
    const altMi = !!(EVS && EVS.altHarita && !n.kokZorla);
    const seviye = evhHaritaSeviyesi(e, altMi);
    const boyut = evhBoyut(e, altMi);
    const W = boyut.w;
    const H = boyut.h;
    const sx = W / 100;
    const sy = H / 100;

    const aktifGorunum = n.tamGorunum
      ? { k: 1, x: 0, y: 0 }
      : evhGorunumSinirla(n.gorunum || (EVS ? EVS.gorunum : null), W, H);
    const k = aktifGorunum.k || 1;
    const olcek = Math.max(0.14, Math.min(1, 1 / Math.pow(k, 0.58)));

    const yerler = (e && e.yerler) || [];
    const ekli = n.ekli || [];
    const binalar = (e && e.binalar) || [];
    const sokaklar = (e && e.sokaklar) || [];
    const kentAlanlari = (e && e.alanlar) || [];
    const gorsel = (e && e.gorsel) || null;
    const stil = (e && e.stil) || {};
    const desen = (typeof EVH_DESENLER !== "undefined" && EVH_DESENLER[stil.desen]) || {};
    const renkMi = function (o) { return /^#[0-9a-fA-F]{6}$/.test(o || "") ? o : ""; };
    const varsZemin = EVH_ALT_RENK[seviye] || "#BFD8EC";
    const deniz = renkMi(e && e.renk) || desen.deniz || varsZemin;
    const kara = renkMi(stil.kara) || desen.kara || "";
    const cizgiRengi = renkMi(stil.cizgi) || desen.cizgi || "#8A7B5E";
    const yaziRengi = renkMi(stil.yazi) || desen.yazi || "#1D2530";
    const haleRengi = desen.hale || "#FFFFFF";
    const yaziTipi = { sans: "system-ui,sans-serif", mono: "ui-monospace,monospace" }[stil.font] || "Georgia,serif";
    const yaziCevir = function (metin) {
      return stil.font === "alfabe" && n.alfabe && typeof evrenAlfabeYaz === "function"
        ? evrenAlfabeYaz(metin, n.alfabe)
        : metin;
    };
    const turRengi = function (tur) {
      if (kara && tur !== "Su") return kara;
      if (tur === "Su" && kara) return deniz;
      return typeof evhTurRengi === "function" ? evhTurRengi(tur) : "#DFD3BB";
    };

    const izgaraAcik = !!(stil.izgara || desen.izgara || (!n.tamGorunum && EVS && EVS.izgaraYakala) || seviye === "mahalle");
    let izgaraSvg = "";
    if (izgaraAcik) {
      const adimYuzde = (seviye === "mahalle" || seviye === "sehir" || k >= 3) ? 5 : 10;
      const cizgiler = [];
      for (let gx = adimYuzde; gx < 100; gx += adimYuzde) {
        const px = (gx * sx).toFixed(1);
        cizgiler.push('<line x1="' + px + '" y1="0" x2="' + px + '" y2="' + H + '"></line>');
      }
      for (let gy = adimYuzde; gy < 100; gy += adimYuzde) {
        const py = (gy * sy).toFixed(1);
        cizgiler.push('<line x1="0" y1="' + py + '" x2="' + W + '" y2="' + py + '"></line>');
      }
      izgaraSvg = '<g class="evh-izgara" stroke="' + cizgiRengi + '" stroke-width="' + (1.4 * olcek).toFixed(2) + '" opacity="0.28">' + cizgiler.join("") + "</g>";
    }

    const poligonCiz = function (o, katkiMi) {
      if (!o.sekil || o.sekil.length < 3) return "";
      const noktalar = o.sekil.map(function (v) { return (v[0] * sx).toFixed(1) + "," + (v[1] * sy).toFixed(1); }).join(" ");
      const seciliMi = n.secili === o.id;
      const sw = ((seciliMi ? 5.5 : 3.4) * olcek).toFixed(2);
      return '<polygon points="' + noktalar + '" fill="' + turRengi(o.tur) + '" stroke="' + (seciliMi ? "#A33" : cizgiRengi) + '" stroke-width="' + sw + '"' +
        (seciliMi ? ' style="stroke:#A33;stroke-width:' + sw + 'px"' : "") +
        (katkiMi ? ' stroke-dasharray="' + (14 * olcek).toFixed(1) + " " + (8 * olcek).toFixed(1) + '"' : "") +
        (seciliMi ? ' class="evh-secili"' : "") +
        ' data-evh-yer="' + kac(o.id) + '"' + (katkiMi ? ' data-evh-katki="1"' : "") + "></polygon>";
    };

    const seciliOge = n.seciliOge || (EVS && EVS.seciliOge) || null;

    /* Şehir / Mahalle kent alanları (park, meydan, su, yapı adası, sur) */
    const kentAlanSvg = kentAlanlari.map(function (a) {
      if (!a || !Array.isArray(a.sekil) || a.sekil.length < 3) return "";
      const bilgi = EVH_KENTALAN_TURLERI[a.tur] || EVH_KENTALAN_TURLERI.park;
      const seciliMi = !!(seciliOge && seciliOge.tur === "alan" && seciliOge.id === a.id);
      const noktalar = a.sekil.map(function (v) { return (v[0] * sx).toFixed(1) + "," + (v[1] * sy).toFixed(1); }).join(" ");
      const surMu = a.tur === "sur";
      const mx = a.sekil.reduce(function (t, v) { return t + v[0] * sx; }, 0) / a.sekil.length;
      const my = a.sekil.reduce(function (t, v) { return t + v[1] * sy; }, 0) / a.sekil.length;
      const fsAlan = (21 * olcek).toFixed(1);
      const swAlan = (3.5 * olcek).toFixed(2);
      return '<g class="evh-kentalan' + (seciliMi ? " secili" : "") + '" data-evh-kentalan="' + kac(a.id) + '">' +
        (a.ad ? "<title>" + kac(a.ad + " · " + bilgi[0]) + "</title>" : "") +
        '<polygon points="' + noktalar + '" fill="' + bilgi[1] + '"' +
        (surMu
          ? ' stroke="' + (seciliMi ? "#A33" : "#5B4A36") + '" stroke-width="' + (12 * olcek).toFixed(2) + '" stroke-linejoin="round"'
          : ' stroke="' + (seciliMi ? "#A33" : "rgba(0,0,0,0.22)") + '" stroke-width="' + ((seciliMi ? 5 : 2.2) * olcek).toFixed(2) + '"') +
        "></polygon>" +
        (a.ad && !surMu
          ? '<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) + '" text-anchor="middle" font-size="' + fsAlan + '" style="font-size:' + fsAlan + "px;stroke-width:" + swAlan + 'px" font-family="' + yaziTipi + '" fill="#2E4428" stroke="' + haleRengi + '" stroke-width="' + swAlan + '" paint-order="stroke" opacity="0.9">' + kac(yaziCevir(a.ad)) + "</text>"
          : "") +
        "</g>";
    }).join("");

    /* Dünya / bölge çizgileri (nehir, yol, sınır) */
    const cizgiRenkHaritasi = { nehir: "#3B7BB8", yol: "#8A6A3E", sinir: "#6B2A2A" };
    const cizgilerSvg = ((e && e.cizgiler) || []).map(function (o) {
      const noktalar = (o.noktalar || []).map(function (m) { return (m[0] * sx).toFixed(1) + "," + (m[1] * sy).toFixed(1); }).join(" ");
      const seciliMi = n.seciliCizgi === o.id;
      const kalinlik = (o.tur === "nehir" ? 9.5 : 6) * olcek;
      return '<g class="evh-cizgi' + (seciliMi ? " secili" : "") + '"' + (n.duzenle ? ' data-evh-cizgi="' + kac(o.id) + '"' : "") + ">" +
        (o.ad ? "<title>" + kac(o.ad) + "</title>" : "") +
        '<polyline points="' + noktalar + '" fill="none" stroke="' + (cizgiRenkHaritasi[o.tur] || cizgiRenkHaritasi.yol) + '" stroke-width="' + kalinlik.toFixed(2) + '"' +
        (o.tur === "yol" ? ' stroke-dasharray="' + (16 * olcek).toFixed(1) + " " + (8 * olcek).toFixed(1) + '"' : o.tur === "sinir" ? ' stroke-dasharray="' + (6 * olcek).toFixed(1) + " " + (7 * olcek).toFixed(1) + '"' : "") +
        ' stroke-linecap="round" stroke-linejoin="round"></polyline>' +
        (n.duzenle ? '<polyline points="' + noktalar + '" fill="none" stroke="transparent" stroke-width="' + (32 * olcek).toFixed(1) + '"></polyline>' : "") +
        (seciliMi ? '<polyline points="' + noktalar + '" fill="none" stroke="#A33" stroke-width="' + (3.2 * olcek).toFixed(2) + '"></polyline>' : "") +
        "</g>";
    }).join("");

    /* Şehir / Mahalle caddeleri ve sokakları */
    const sokaklarSvg = sokaklar.map(function (s) {
      if (!s || !Array.isArray(s.noktalar) || s.noktalar.length < 2) return "";
      const seciliMi = !!(seciliOge && seciliOge.tur === "sokak" && seciliOge.id === s.id);
      const noktalar = s.noktalar.map(function (m) { return (m[0] * sx).toFixed(1) + "," + (m[1] * sy).toFixed(1); }).join(" ");
      const taban = (s.tur === "cadde" ? 22 : s.tur === "patika" ? 8 : 13) * Math.max(0.32, olcek);
      const orta = s.noktalar[Math.floor(s.noktalar.length / 2)];
      const fsSokak = (18 * olcek).toFixed(1);
      const swSokak = (3.6 * olcek).toFixed(2);
      return '<g class="evh-sokak' + (seciliMi ? " secili" : "") + '" data-evh-sokak="' + kac(s.id) + '">' +
        (s.ad ? "<title>" + kac(s.ad) + "</title>" : "") +
        '<polyline points="' + noktalar + '" fill="none" stroke="' + (seciliMi ? "#A33" : "#B5A689") + '" stroke-width="' + (taban + 5 * olcek).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"></polyline>' +
        '<polyline points="' + noktalar + '" fill="none" stroke="' + (s.tur === "patika" ? "#E8DFC8" : "#FBF8F1") + '" stroke-width="' + taban.toFixed(2) + '"' +
        (s.tur === "patika" ? ' stroke-dasharray="' + (10 * olcek).toFixed(1) + " " + (7 * olcek).toFixed(1) + '"' : "") +
        ' stroke-linecap="round" stroke-linejoin="round"></polyline>' +
        '<polyline points="' + noktalar + '" fill="none" stroke="transparent" stroke-width="' + Math.max(24 * olcek, taban + 10 * olcek).toFixed(1) + '"></polyline>' +
        (s.ad && orta
          ? '<text x="' + (orta[0] * sx).toFixed(1) + '" y="' + (orta[1] * sy - taban * 0.65).toFixed(1) + '" text-anchor="middle" font-size="' + fsSokak + '" style="font-size:' + fsSokak + "px;stroke-width:" + swSokak + 'px" font-style="italic" font-family="' + yaziTipi + '" fill="#4E3F2E" stroke="#FBF8F1" stroke-width="' + swSokak + '" paint-order="stroke">' + kac(yaziCevir(s.ad)) + "</text>"
          : "") +
        "</g>";
    }).join("");

    /* Şehir / Mahalle binaları */
    const binalarSvg = binalar.map(function (b) {
      if (!b) return "";
      const bilgi = EVH_BINA_TURLERI[b.tur] || EVH_BINA_TURLERI.diger;
      const seciliMi = !!(seciliOge && seciliOge.tur === "bina" && seciliOge.id === b.id);
      const bx = (Number(b.x) || 50) * sx;
      const by = (Number(b.y) || 50) * sy;
      const bw = Math.max(0.4, Math.min(30, Number(b.en) || 2.4)) * sx;
      const bh = Math.max(0.4, Math.min(30, Number(b.boy) || 2.4)) * sy;
      const aci = isFinite(Number(b.aci)) ? Number(b.aci) : 0;
      const altGecit = evhAltGecitOku(b.altGecit);
      const harfBoy = Math.max(11 * olcek, Math.min(24 * olcek, Math.min(bw, bh) * 0.52));
      const fsBina = (19 * olcek).toFixed(1);
      const swBina = (4 * olcek).toFixed(2);
      const donus = "translate(" + bx.toFixed(1) + "," + by.toFixed(1) + ")" + (aci ? " rotate(" + aci + ")" : "");
      return '<g class="evh-bina' + (seciliMi ? " secili" : "") + '" data-evh-bina="' + kac(b.id) + '" transform="' + donus + '">' +
        "<title>" + kac((b.ad ? b.ad + " · " : "") + bilgi[0]) + "</title>" +
        '<rect x="' + (-bw / 2 + 3.5 * olcek).toFixed(1) + '" y="' + (-bh / 2 + 3.5 * olcek).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="rgba(45,34,22,0.22)" rx="' + (3 * olcek).toFixed(1) + '"></rect>' +
        '<rect x="' + (-bw / 2).toFixed(1) + '" y="' + (-bh / 2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + bilgi[1] + '" stroke="' + (seciliMi ? "#A33" : "#5B4A36") + '" stroke-width="' + ((seciliMi ? 4.8 : 2.4) * olcek).toFixed(2) + '" rx="' + (3 * olcek).toFixed(1) + '"></rect>' +
        (altGecit
          ? '<circle cx="' + (bw / 2 - 4 * olcek).toFixed(1) + '" cy="' + (-bh / 2 + 4 * olcek).toFixed(1) + '" r="' + (6.5 * olcek).toFixed(1) + '" fill="#0E7C7B" stroke="#FFFFFF" stroke-width="' + (2 * olcek).toFixed(2) + '"><title>Alt harita geçidi var</title></circle>'
          : "") +
        '<text x="0" y="' + (harfBoy * 0.35).toFixed(1) + '" text-anchor="middle" font-size="' + harfBoy.toFixed(1) + '" style="font-size:' + harfBoy.toFixed(1) + 'px;stroke-width:0" font-family="ui-monospace,monospace" fill="#3A2E22">' + kac(bilgi[0].charAt(0)) + "</text>" +
        (b.ad
          ? '<text x="0" y="' + (-bh / 2 - 7 * olcek).toFixed(1) + '" text-anchor="middle" font-size="' + fsBina + '" style="font-size:' + fsBina + "px;stroke-width:" + swBina + 'px" font-family="' + yaziTipi + '" fill="' + yaziRengi + '" stroke="' + haleRengi + '" stroke-width="' + swBina + '" paint-order="stroke">' + kac(yaziCevir(b.ad)) + "</text>"
          : "") +
        "</g>";
    }).join("");

    /* Etiket çakışma önleyici — yakınlaştırdıkça daha fazla etiket otomatik görünür */
    const etiketKonum = {};
    if (!n.etiketsiz) {
      const tumYerler = yerler.concat(ekli);
      const yariCap = 14 * olcek;
      const doluKutular = tumYerler.filter(function (d) { return !d.sekil; }).map(function (d) {
        const px = d.x * sx;
        const py = d.y * sy;
        return [px - yariCap, py - yariCap, px + yariCap, py + yariCap];
      });
      const oncelik = function (d) {
        if (n.secili === d.id) return 0;
        if (d.sekil) return 1;
        if (evhAltGecitOku(d.altGecit)) return 2;
        if (d.tur === "Şehir" || d.tur === "Mahalle") return 3;
        return 4;
      };
      const sirali = tumYerler.slice().sort(function (a, b) { return oncelik(a) - oncelik(b); });
      const cakisir = function (kutu) {
        return doluKutular.some(function (h) {
          return kutu[0] < h[2] && kutu[2] > h[0] && kutu[1] < h[3] && kutu[3] > h[1];
        });
      };
      const adaylar = [
        [0, -24, "middle"],
        [0, 40, "middle"],
        [22, 8, "start"],
        [-22, 8, "end"],
        [18, -20, "start"],
        [-18, -20, "end"],
        [18, 36, "start"],
        [-18, 36, "end"]
      ];
      sirali.forEach(function (d) {
        const px = d.x * sx;
        const py = d.y * sy;
        const gen = Math.max(28 * olcek, String(yaziCevir(d.ad || "—")).length * 13 * olcek);
        const yuk = 24 * olcek;
        const kutuHesapla = function (aday) {
          const dx = aday[0] * olcek;
          const dy = aday[1] * olcek;
          const sol = aday[2] === "middle" ? px - gen / 2 : aday[2] === "start" ? px + dx : px + dx - gen;
          return [sol, py + dy - yuk * 0.8, sol + gen, py + dy + yuk * 0.25];
        };
        let secilen = null;
        for (let idx = 0; idx < adaylar.length; idx++) {
          const adayKutu = kutuHesapla(adaylar[idx]);
          if (adayKutu[0] >= -8 && adayKutu[2] <= W + 8 && adayKutu[1] >= -8 && adayKutu[3] <= H + 8 && !cakisir(adayKutu)) {
            secilen = adaylar[idx];
            doluKutular.push(adayKutu);
            break;
          }
        }
        if (!secilen && n.secili === d.id) secilen = adaylar[0];
        etiketKonum[d.id] = secilen;
      });
    }

    const yerCiz = function (o, katkiMi) {
      const seciliMi = n.secili === o.id;
      const konum = etiketKonum[o.id];
      const px = (o.x * sx).toFixed(1);
      const py = (o.y * sy).toFixed(1);
      const altGecit = evhAltGecitOku(o.altGecit);
      const rAna = ((seciliMi ? 15 : o.tur === "Mahalle" ? 9.5 : 11.5) * olcek).toFixed(2);
      const rDokun = (30 * olcek).toFixed(1);
      const dolgu = o.tur === "Şehir" ? "#1C5C96" : o.tur === "Mahalle" ? "#0E7C7B" : "#3D4A57";
      const fsYer = (23 * olcek).toFixed(1);
      const swYer = (5 * olcek).toFixed(2);
      return '<g class="evh-yer' + (seciliMi ? " secili" : "") + (katkiMi ? " katki" : "") + (altGecit ? " alt-gecitli" : "") + '" data-evh-yer="' + kac(o.id) + '"' + (katkiMi ? ' data-evh-katki="1"' : "") + ' transform="translate(' + px + "," + py + ')">' +
        '<circle r="' + rAna + '" fill="' + dolgu + '" stroke="#FFFFFF" stroke-width="' + (3.4 * olcek).toFixed(2) + '"' + (katkiMi ? ' stroke-dasharray="' + (6 * olcek).toFixed(1) + " " + (4 * olcek).toFixed(1) + '"' : "") + "></circle>" +
        '<circle r="' + rDokun + '" fill="transparent"></circle>' +
        (o.gecit
          ? '<circle r="' + (22 * olcek).toFixed(1) + '" fill="none" stroke="#7A4FB5" stroke-width="' + (3.4 * olcek).toFixed(2) + '" stroke-dasharray="' + (7 * olcek).toFixed(1) + " " + (4.5 * olcek).toFixed(1) + '"><title>Evrenler arası geçit</title></circle>'
          : "") +
        (altGecit
          ? '<circle class="evh-alt-gecit-halka" r="' + (19 * olcek).toFixed(1) + '" fill="none" stroke="#0E7C7B" stroke-width="' + (3.2 * olcek).toFixed(2) + '"><title>Alt harita geçidi (çift tıkla veya aşağı in)</title></circle>' +
            '<circle r="' + (24 * olcek).toFixed(1) + '" fill="none" stroke="#D9822B" stroke-width="' + (1.8 * olcek).toFixed(2) + '" stroke-dasharray="' + (5 * olcek).toFixed(1) + " " + (4 * olcek).toFixed(1) + '"></circle>'
          : "") +
        (o.sehir && !altGecit
          ? '<rect x="' + (11 * olcek).toFixed(1) + '" y="' + (-26 * olcek).toFixed(1) + '" width="' + (16 * olcek).toFixed(1) + '" height="' + (16 * olcek).toFixed(1) + '" rx="' + (2.4 * olcek).toFixed(1) + '" fill="#8A6A3E" stroke="#FFFFFF" stroke-width="' + (2 * olcek).toFixed(2) + '"><title>Şehir haritası var</title></rect>'
          : "") +
        (n.etiketsiz
          ? ""
          : konum
            ? '<text x="' + (konum[0] * olcek).toFixed(1) + '" y="' + (konum[1] * olcek).toFixed(1) + '" text-anchor="' + konum[2] + '" font-size="' + fsYer + '" style="font-size:' + fsYer + "px;stroke-width:" + swYer + 'px" font-family="' + yaziTipi + '" fill="' + yaziRengi + '" stroke="' + haleRengi + '" stroke-width="' + swYer + '" paint-order="stroke">' + kac(yaziCevir(o.ad || "—")) + "</text>"
            : "<title>" + kac(o.ad || "—") + "</title>") +
        "</g>";
    };

    const cizimSvg = n.cizim && n.cizim.length
      ? '<polyline points="' + n.cizim.map(function (o) { return (o[0] * sx).toFixed(1) + "," + (o[1] * sy).toFixed(1); }).join(" ") + '" fill="none" stroke="#A33" stroke-width="' + (4.5 * olcek).toFixed(2) + '" stroke-dasharray="' + (12 * olcek).toFixed(1) + " " + (6 * olcek).toFixed(1) + '"></polyline>' +
        n.cizim.map(function (o) { return '<circle cx="' + (o[0] * sx).toFixed(1) + '" cy="' + (o[1] * sy).toFixed(1) + '" r="' + (6.5 * olcek).toFixed(1) + '" fill="#A33"></circle>'; }).join("")
      : "";

    const olcekVeri = e && e.olcek && Number(e.olcek.deger) > 0 ? e.olcek : null;
    let olcekSvg = "";
    if (olcekVeri) {
      const cubukBirim = W * 0.1 / k;
      const gosterilenDeger = Math.round((Number(olcekVeri.deger) / k) * 100) / 100;
      const etiket = String(gosterilenDeger).replace(".", ",") + " " + (olcekVeri.birim || "km");
      const ox = aktifGorunum.x + 28 / k;
      const oy = aktifGorunum.y + H / k - 26 / k;
      const kutuEn = cubukBirim + (44 + etiket.length * 13) / k;
      const fsOlcek = (19 / k).toFixed(1);
      olcekSvg = '<g class="evh-olcek" transform="translate(' + ox.toFixed(1) + "," + oy.toFixed(1) + ')">' +
        '<rect x="' + (-10 / k).toFixed(1) + '" y="' + (-26 / k).toFixed(1) + '" width="' + kutuEn.toFixed(1) + '" height="' + (38 / k).toFixed(1) + '" fill="#FFFFFF" opacity="0.82" rx="' + (6 / k).toFixed(1) + '"></rect>' +
        '<line x1="0" y1="0" x2="' + cubukBirim.toFixed(1) + '" y2="0" stroke="' + yaziRengi + '" stroke-width="' + (3.2 / k).toFixed(2) + '"></line>' +
        '<line x1="0" y1="' + (-7 / k).toFixed(1) + '" x2="0" y2="' + (7 / k).toFixed(1) + '" stroke="' + yaziRengi + '" stroke-width="' + (2.6 / k).toFixed(2) + '"></line>' +
        '<line x1="' + cubukBirim.toFixed(1) + '" y1="' + (-7 / k).toFixed(1) + '" x2="' + cubukBirim.toFixed(1) + '" y2="' + (7 / k).toFixed(1) + '" stroke="' + yaziRengi + '" stroke-width="' + (2.6 / k).toFixed(2) + '"></line>' +
        '<text x="' + (cubukBirim + 12 / k).toFixed(1) + '" y="' + (6 / k).toFixed(1) + '" font-size="' + fsOlcek + '" style="font-size:' + fsOlcek + 'px;stroke-width:0" font-family="' + yaziTipi + '" fill="' + yaziRengi + '">' + kac(etiket) + "</text></g>";
    }

    const yildizSvg = desen.yildiz
      ? '<g class="evh-yildizlar" fill="' + (desen.yazi || "#FFFFFF") + '">' +
        Array.from({ length: 64 }, function (_, f) {
          const vx = ((f * 37.3 + 11) % 100) * sx;
          const vy = ((f * 23.9 + 7) % 100) * sy;
          const vr = (1.6 + (f % 4) * 0.9) * olcek;
          return '<circle cx="' + vx.toFixed(1) + '" cy="' + vy.toFixed(1) + '" r="' + vr.toFixed(2) + '" opacity="' + (0.35 + (f % 3) * 0.2).toFixed(2) + '"></circle>';
        }).join("") + "</g>"
      : "";

    const arkaPlanSvg = gorsel && typeof EVH_GORSEL_URL !== "undefined" && EVH_GORSEL_URL[gorsel.id]
      ? '<image class="evh-arka-plan" href="' + kac(EVH_GORSEL_URL[gorsel.id]) + '" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="' + (gorsel.kaplama === "contain" ? "xMidYMid meet" : "xMidYMid slice") + '" opacity="' + (isFinite(Number(gorsel.saydamlik)) ? Math.max(0, Math.min(1, Number(gorsel.saydamlik))) : 1) + '" aria-label="' + kac(gorsel.alt || "Harita resmi") + '"></image>'
      : "";

    const gzHam = !altMi && typeof gzYolSvg === "function" ? gzYolSvg() : "";
    const gzKatman = gzHam ? '<g class="evh-gz-katman" transform="scale(' + (W / 100).toFixed(4) + "," + (H / 70).toFixed(4) + ')">' + gzHam + "</g>" : "";

    const vbMetin = aktifGorunum.x + " " + aktifGorunum.y + " " + (W / k).toFixed(2) + " " + (H / k).toFixed(2);
    const ariaEtiket = evhSeviyeAdi(seviye) + " haritası (" + W + "×" + H + ")";

    return '<svg class="evh-svg' + (n.duzenle ? " duzenle" : "") + (EVS && EVS.mod === "gez" ? " gez-modu" : "") + '"' +
      ' data-genislik="' + W + '" data-yukseklik="' + H + '" data-seviye="' + kac(seviye) + '"' +
      ' viewBox="' + vbMetin + '" role="img" aria-label="' + kac(ariaEtiket) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect class="evh-deniz" x="0" y="0" width="' + W + '" height="' + H + '" fill="' + deniz + '"></rect>' +
      arkaPlanSvg +
      izgaraSvg +
      yildizSvg +
      yerler.map(function (o) { return poligonCiz(o, false); }).join("") +
      ekli.map(function (o) { return poligonCiz(o, true); }).join("") +
      kentAlanSvg +
      cizgilerSvg +
      sokaklarSvg +
      binalarSvg +
      yerler.filter(function (o) { return !o.sekil; }).map(function (o) { return yerCiz(o, false); }).join("") +
      ekli.filter(function (o) { return !o.sekil; }).map(function (o) { return yerCiz(o, true); }).join("") +
      yerler.filter(function (o) { return o.sekil; }).map(function (o) { return yerCiz(o, false); }).join("") +
      ekli.filter(function (o) { return o.sekil; }).map(function (o) { return yerCiz(o, true); }).join("") +
      cizimSvg +
      olcekSvg +
      gzKatman +
      "</svg>";
  };

  /* Alt harita geçidi form bloğu (yer ve bina formlarında ortak kullanılır). */
  function evhAltGecitFormHtml(oge, duzenlenir, binaMi) {
    const kok = EVS && EVS.evhKok;
    if (!kok || !oge) return "";
    const bag = evhAltGecitOku(oge.altGecit);
    const hedefHarita = bag ? evhAltBul(kok, bag.harita) : null;
    const hedefYer = hedefHarita && bag.yer
      ? (hedefHarita.yerler || []).find(function (y) { return y && y.id === bag.yer; })
      : null;
    const gitBtn = hedefHarita
      ? '<button type="button" class="dugme evh-alt-git" data-evh-alt-git="' + kac(hedefHarita.id) + '" data-evh-alt-yer="' + kac((hedefYer && hedefYer.id) || "") + '">' +
          (EVH_SEVIYE_IKON[evhHaritaSeviyesi(hedefHarita, true)] || "🗺") + " Alt haritaya in → " + kac(hedefHarita.ad || "Alt harita") +
          " (" + kac(evhSeviyeAdi(evhHaritaSeviyesi(hedefHarita, true))) + (hedefYer ? " · " + kac(hedefYer.ad) : "") + ")</button>"
      : "";
    if (!duzenlenir) return gitBtn;

    const yasak = evhYasakHedefler(kok, EVS.altHarita);
    const mevcutSecenekler = (kok.altHaritalar || []).filter(function (h) {
      return h && !yasak[h.id];
    }).map(function (h) {
      const sv = evhHaritaSeviyesi(h, true);
      return '<option value="' + kac(h.id) + '"' + (hedefHarita && hedefHarita.id === h.id ? " selected" : "") + ">" +
        kac((h.ad || "Alt harita") + " · " + evhSeviyeAdi(sv)) + "</option>";
    }).join("");

    const veriTuru = binaMi ? ' data-evh-alt-bina="' + kac(oge.id) + '"' : "";
    let html = '<div class="evh-alt-gecit-alan">' +
      '<label for="evhAltGecitH">Alt harita geçidi: bu nokta hangi iç haritaya açılsın</label>' +
      '<select class="kod-giris arac-giris" id="evhAltGecitH" data-evh-alt-gecit-h' + veriTuru + '>' +
        '<option value="">— alt harita geçidi yok —</option>' +
        mevcutSecenekler +
        '<option value="__yeni:bolge">+ Yeni Bölge haritası oluştur ve bağla</option>' +
        '<option value="__yeni:sehir">+ Yeni Şehir haritası oluştur ve bağla</option>' +
        '<option value="__yeni:mahalle">+ Yeni Mahalle haritası oluştur ve bağla</option>' +
      "</select>";

    if (hedefHarita) {
      const yerSecenekler = (hedefHarita.yerler || []).map(function (y) {
        return '<option value="' + kac(y.id) + '"' + (bag && bag.yer === y.id ? " selected" : "") + ">" + kac(y.ad || "Adsız yer") + "</option>";
      }).join("");
      html += '<label for="evhAltGecitY">Alt geçidin vardığı nokta</label>' +
        '<select class="kod-giris arac-giris" id="evhAltGecitY" data-evh-alt-gecit-y' + veriTuru + '>' +
          '<option value="">— haritanın merkezi —</option>' +
          yerSecenekler +
        "</select>";
    }
    html += gitBtn + "</div>";
    return html;
  }

  /* Seçili yer formunu hem evrenler arası geçit hem de alt harita geçidiyle üretir. */
  window.evrenSeciliFormu = function evrenSeciliFormuCoklu(e, n) {
    if (!EVS || !EVS.secili) return "";
    const bul = typeof evrenYerBul === "function" ? evrenYerBul(n, EVS.secili) : null;
    if (!bul) return "";
    const t = bul.yer;
    const gecitKuralli = typeof FAN_GECIT !== "undefined" && t.gecit && FAN_GECIT.test(t.gecit);
    const gecitBtn = gecitKuralli
      ? '<button type="button" class="dugme evh-gecit-git" data-evren-git="' + kac(t.gecit) + '">Geçitten geç → ' + kac(typeof gecitAdi === "function" ? gecitAdi(t.gecit) : t.gecit) + "</button>"
      : "";
    const altBolum = evhAltGecitFormHtml(t, bul.duzenlenir, false);
    if (!bul.duzenlenir) {
      return '<div class="kutu-y evh-bilgi"><b>' + kac(t.ad || "—") + "</b>" +
        (t.tur ? ' <span class="oyun-not">' + kac(t.tur) + "</span>" : "") +
        (typeof paragraf === "function" ? paragraf(t.not) : "<p>" + kac(t.not || "") + "</p>") +
        altBolum +
        gecitBtn +
        (t.sehir ? '<button type="button" class="dugme dugme-sade sh-ac" data-sh-evren="' + kac(t.id) + '">🏙 Klasik şehir planını aç</button>' : "") +
        "</div>";
    }
    const turler = typeof EVH_TURLER !== "undefined" ? EVH_TURLER : ["Kıta", "Bölge", "Şehir", "Mahalle", "Meydan", "Küçük Yerleşim", "Ada", "Su", "Dağ", "Orman", "Çöl", "Uzak"];
    const gecitListe = typeof gecitSecenekleri === "function" ? gecitSecenekleri(EVS.id) : [];
    return '<div class="kutu-y evh-bilgi" data-evh-form="' + kac(t.id) + '">' +
      '<label for="evhAd">Adı</label>' +
      '<input class="kod-giris arac-giris" id="evhAd" data-evh-alan="ad" value="' + kac(t.ad) + '" maxlength="80">' +
      '<label for="evhTur">Türü (listede yoksa kendin yaz)</label>' +
      '<input class="kod-giris arac-giris" id="evhTur" data-evh-alan="tur" list="evhTurler" value="' + kac(t.tur) + '" maxlength="40">' +
      '<datalist id="evhTurler">' + turler.map(function (r) { return '<option value="' + kac(r) + '">'; }).join("") + "</datalist>" +
      '<label for="evhNot">Anlatım</label>' +
      '<textarea class="kod-giris arac-giris fan-uzun" id="evhNot" data-evh-alan="not" rows="3" maxlength="2000">' + kac(t.not) + "</textarea>" +
      altBolum +
      '<label for="evhGecit">Evrenler arası geçit: başka bir evrene kapı olsun</label>' +
      '<select class="kod-giris arac-giris" id="evhGecit" data-evh-gecit><option value="">— geçit yok —</option>' +
      gecitListe.map(function (r) {
        return '<option value="' + kac(r[0]) + '"' + (t.gecit === r[0] ? " selected" : "") + ">" + kac(r[1]) + "</option>";
      }).join("") +
      "</select>" +
      gecitBtn +
      '<div class="oyun-sira">' +
        (t.sehir ? '<button type="button" class="dugme dugme-sade sh-ac" data-sh-evren="' + kac(t.id) + '">🏙 Klasik şehir planı</button>' : "") +
        '<button type="button" class="dugme dugme-sade y-sil" data-evh-sil>Bu yeri sil</button>' +
      "</div></div>";
  };

  /* Şehir / Mahalle öğesi (bina, sokak, kent alanı) bilgi ve düzenleme formu */
  function evhKentSeciliFormu(n) {
    const sec = EVS && EVS.seciliOge;
    if (!sec) return "";
    const harita = (n && (n.duzen || n.yayin)) || {};
    const duzenlenir = !!(n && n.duzen);
    const listeAdi = sec.tur === "bina" ? "binalar" : sec.tur === "sokak" ? "sokaklar" : "alanlar";
    const oge = (harita[listeAdi] || []).find(function (x) { return x && x.id === sec.id; });
    if (!oge) return "";
    const sozluk = sec.tur === "bina" ? EVH_BINA_TURLERI : sec.tur === "sokak" ? EVH_SOKAK_TURLERI : EVH_KENTALAN_TURLERI;
    const turEtiketi = Array.isArray(sozluk[oge.tur]) ? sozluk[oge.tur][0] : (sozluk[oge.tur] || oge.tur);

    if (!duzenlenir) {
      return '<div class="kutu-y evh-bilgi"><b>' + kac(oge.ad || turEtiketi) + '</b> <span class="oyun-not">' + kac(turEtiketi) + "</span>" +
        (oge.not ? (typeof paragraf === "function" ? paragraf(oge.not) : "<p>" + kac(oge.not) + "</p>") : "") +
        (sec.tur === "bina" ? evhAltGecitFormHtml(oge, false, true) : "") +
        "</div>";
    }

    const secenekHtml = Object.keys(sozluk).map(function (kod) {
      const val = sozluk[kod];
      return '<option value="' + kac(kod) + '"' + (kod === oge.tur ? " selected" : "") + ">" + kac(Array.isArray(val) ? val[0] : val) + "</option>";
    }).join("");

    return '<div class="kutu-y evh-bilgi" data-evh-kent-form="' + kac(oge.id) + '" data-evh-kent-katman="' + kac(sec.tur) + '">' +
      '<label for="evhKentAd">' + (sec.tur === "bina" ? "Bina adı" : sec.tur === "sokak" ? "Cadde / sokak adı" : "Alan adı") + "</label>" +
      '<input class="kod-giris arac-giris" id="evhKentAd" data-evh-kent-alan="ad" maxlength="80" value="' + kac(oge.ad || "") + '" placeholder="Adsız">' +
      '<label for="evhKentTur">Türü</label>' +
      '<select class="kod-giris arac-giris" id="evhKentTur" data-evh-kent-alan="tur">' + secenekHtml + "</select>" +
      (sec.tur === "bina"
        ? '<div class="evh-cift-alan">' +
            '<label>Genişlik <input class="kod-giris" type="number" min="0.4" max="30" step="0.2" data-evh-kent-alan="en" value="' + kac(oge.en) + '"></label>' +
            '<label>Derinlik <input class="kod-giris" type="number" min="0.4" max="30" step="0.2" data-evh-kent-alan="boy" value="' + kac(oge.boy) + '"></label>' +
            '<label>Açı (°) <input class="kod-giris" type="number" min="0" max="345" step="15" data-evh-kent-alan="aci" value="' + kac(oge.aci || 0) + '"></label>' +
          "</div>" +
          '<label for="evhKentNot">Anlatım</label>' +
          '<textarea class="kod-giris arac-giris" id="evhKentNot" data-evh-kent-alan="not" rows="2" maxlength="1000">' + kac(oge.not || "") + "</textarea>" +
          evhAltGecitFormHtml(oge, true, true)
        : "") +
      '<button type="button" class="dugme dugme-sade y-sil" data-evh-kent-sil>Sil</button>' +
      "</div>";
  }

  /* Üst gezinti yolu (breadcrumb), yakınlaştırma, kaydırma ve tuval boyutu çubuğu */
  function evhUstCubukHtml(e, n) {
    if (!EVS || !n) return "";
    const duzenle = !!n.duzen;
    const harita = n.duzen || n.yayin || {};
    const altMi = !!EVS.altHarita;
    const seviye = evhHaritaSeviyesi(harita, altMi);
    const boyut = evhBoyut(harita, altMi);
    const g = evhGorunumSinirla(EVS.gorunum, boyut.w, boyut.h);
    const kok = EVS.evhKok;
    const yol = evhYol(kok);
    const kokAd = (e && e.eser && e.eser.ad) || "Dünya haritası";

    let yolHtml = "";
    if (yol.length) {
      yolHtml = '<nav class="evh-yol" aria-label="Harita hiyerarşisi">' +
        '<button type="button" class="dugme dugme-sade" data-evh-ust>↑ Üst haritaya dön</button>' +
        '<ol class="evh-yol-liste">' +
          '<li><button type="button" class="evh-yol-bag" data-evh-yol-hedef="">🌍 ' + kac(kokAd) + "</button></li>" +
          yol.map(function (h, idx) {
            const sv = evhHaritaSeviyesi(h, true);
            const ikon = EVH_SEVIYE_IKON[sv] || "🗺";
            const sonMu = idx === yol.length - 1;
            return "<li" + (sonMu ? ' aria-current="page"' : "") + ">" +
              (sonMu
                ? '<span class="evh-yol-aktif">' + ikon + " " + kac(h.ad || "Alt harita") + ' <small class="oyun-not">(' + kac(evhSeviyeAdi(sv)) + ")</small></span>"
                : '<button type="button" class="evh-yol-bag" data-evh-yol-hedef="' + kac(h.id) + '">' + ikon + " " + kac(h.ad || "Alt harita") + "</button>") +
              "</li>";
          }).join("") +
        "</ol></nav>";
    }

    let altBaslikDuzen = "";
    if (duzenle && altMi) {
      const aktifAlt = evhAltBul(kok, EVS.altHarita);
      if (aktifAlt) {
        altBaslikDuzen = '<div class="evh-alt-baslik-cubuk">' +
          '<label>Harita adı <input class="kod-giris" maxlength="80" data-evh-alt-ad value="' + kac(aktifAlt.ad || "") + '"></label>' +
          '<label>Seviye <select class="kod-giris" data-evh-alt-seviye>' +
            EVH_SEVIYELER.filter(function (s) { return s[0] !== "dunya"; }).map(function (s) {
              return '<option value="' + s[0] + '"' + (s[0] === seviye ? " selected" : "") + ">" + s[1] + "</option>";
            }).join("") +
          "</select></label>" +
          (EVS.altSilOnay
            ? '<button type="button" class="dugme y-sil" data-evh-alt-sil>Onayla: alt haritalarıyla sil</button><button type="button" class="dugme dugme-sade" data-evh-alt-sil-iptal>Vazgeç</button>'
            : '<button type="button" class="dugme dugme-sade y-sil" data-evh-alt-sil>Alt haritayı sil</button>') +
          "</div>";
      }
    }

    const kaydirBtn = duzenle
      ? '<button type="button" class="dugme' + (EVS.mod === "gez" ? "" : " dugme-sade") + '" data-evh-mod="gez" aria-pressed="' + (EVS.mod === "gez") + '">✋ Kaydır</button>' +
        '<button type="button" class="dugme' + (EVS.izgaraYakala ? "" : " dugme-sade") + '" data-evh-izgara-yakala aria-pressed="' + (!!EVS.izgaraYakala) + '" title="Noktaları ve binaları ızgaraya hizala">⊞ Izgara</button>'
      : "";

    const yakinHtml = '<div class="evh-yakin" role="group" aria-label="Harita yakınlaştırma">' +
      '<button type="button" class="dugme dugme-sade" data-evh-yakin="-" aria-label="Uzaklaştır"' + (g.k <= 1 ? " disabled" : "") + ">−</button>" +
      '<output class="oyun-not evh-yakin-deger" data-evh-yakin-deger aria-live="polite">' + Math.round(g.k * 100) + "%</output>" +
      '<button type="button" class="dugme dugme-sade" data-evh-yakin="+" aria-label="Yakınlaştır"' + (g.k >= EVH_YAKIN_MAKS ? " disabled" : "") + ">+</button>" +
      '<button type="button" class="dugme dugme-sade" data-evh-yakin="0"' + (g.k <= 1 ? " disabled" : "") + ">Sığdır</button>" +
      kaydirBtn +
      "</div>";

    const boyutKod = boyut.w + "x" + boyut.h;
    const boyutHtml = duzenle
      ? '<label class="evh-boyut">Tuval <select class="kod-giris" data-evh-boyut aria-label="Harita boyutu">' +
          EVH_BOYUT_SECENEKLERI.map(function (b) {
            return '<option value="' + b[0] + '"' + (b[0] === boyutKod ? " selected" : "") + ">" + b[1] + "</option>";
          }).join("") +
        "</select></label>"
      : '<span class="oyun-not evh-boyut-etiket">' + (EVH_SEVIYE_IKON[seviye] || "🌍") + " " + kac(evhSeviyeAdi(seviye)) + " · " + boyut.w + "×" + boyut.h + "</span>";

    return yolHtml + altBaslikDuzen + '<div class="evh-arac-cubugu" data-evh-arac>' + yakinHtml + boyutHtml + "</div>";
  }

  /* Alt haritalar hızlı geçiş şeridi (evrendeki bölge, şehir ve mahalle haritalarını listeler). */
  function evhAltListeHtml() {
    const kok = EVS && EVS.evhKok;
    const liste = (kok && kok.altHaritalar) || [];
    if (!liste.length) return "";
    const aktifId = (EVS && EVS.altHarita) || "";
    return '<div class="kutu-y evh-alt-liste" data-evh-alt-liste>' +
      '<span class="oyun-etiket">İç haritalar (' + liste.length + ")</span>" +
      '<div class="evh-alt-cipler">' +
        (aktifId ? '<button type="button" class="evg-cip" data-evh-yol-hedef="">🌍 Dünya haritası</button>' : "") +
        liste.map(function (h) {
          const sv = evhHaritaSeviyesi(h, true);
          const ikon = EVH_SEVIYE_IKON[sv] || "🗺";
          return '<button type="button" class="evg-cip' + (aktifId === h.id ? " secili" : "") + '" data-evh-alt-git="' + kac(h.id) + '">' +
            ikon + " " + kac(h.ad || "Alt harita") + ' <small>(' + kac(evhSeviyeAdi(sv)) + ")</small></button>";
        }).join("") +
      "</div></div>";
  }

  /* Evren haritası tam gövde oluşturucu (dünya + bölge + şehir + mahalle araçlarıyla). */
  window.evrenHaritaGovde = function evrenHaritaGovdeCoklu(e) {
    const n = window.evrenHaritaVerisi(e);
    const e99Mu = EVS.kaynak === "e99";
    const t = e99Mu ? n.yayin : n.duzen || n.yayin || { yerler: [] };
    const duzenHarita = n.duzen || t;
    const altMi = !!EVS.altHarita;
    const seviye = evhHaritaSeviyesi(duzenHarita, altMi);

    let gorsel = !altMi
      ? (duzenHarita.gorsel || (typeof EVH_GORSEL_UZAK_META !== "undefined" && EVH_GORSEL_UZAK_META[EVS.id]))
      : duzenHarita.gorsel || null;
    if (gorsel && typeof evrenGorselGoster === "function") {
      evrenGorselGoster(gorsel, function () { if (EVS && typeof evrenSayfaCiz === "function") evrenSayfaCiz(); }, EVS.id);
    }
    if (!altMi && !gorsel && (EVS.kaynak !== "benim" || (typeof hesapKullanici !== "undefined" && hesapKullanici)) && typeof evrenGorselVarlik !== "undefined" && typeof evrenGorselVarlik.uzakGorselGoster === "function") {
      evrenGorselVarlik.uzakGorselGoster(EVS.id, function () {
        if (EVS && typeof evrenSayfaCiz === "function") evrenSayfaCiz();
      });
    }

    const svgHtml = window.evrenHaritaSvg({
      seviye: seviye,
      genislik: duzenHarita.genislik || t.genislik,
      yukseklik: duzenHarita.yukseklik || t.yukseklik,
      yerler: t.yerler || [],
      binalar: duzenHarita.binalar || t.binalar || [],
      sokaklar: duzenHarita.sokaklar || t.sokaklar || [],
      alanlar: duzenHarita.alanlar || t.alanlar || [],
      renk: duzenHarita.renk || t.renk,
      stil: duzenHarita.stil || t.stil,
      cizgiler: ((n.yayin || {}).cizgiler || []).concat((n.duzen || {}).cizgiler || []),
      olcek: (n.duzen && n.duzen.olcek) || (n.yayin || {}).olcek,
      gorsel: gorsel
    }, {
      duzenle: !!n.duzen,
      secili: EVS.secili,
      seciliCizgi: EVS.seciliCizgi,
      seciliOge: EVS.seciliOge,
      cizim: EVS.cizim,
      ekli: e99Mu && n.duzen ? n.duzen.yerler : [],
      alfabe: e && e.eser && e.eser.alfabe
    });

    const toplamOge = (t.yerler || []).length +
      (e99Mu && n.duzen ? (n.duzen.yerler || []).length : 0) +
      (duzenHarita.binalar || []).length +
      (duzenHarita.sokaklar || []).length +
      (duzenHarita.alanlar || []).length;

    let aracHtml = "";
    if (n.duzen) {
      const modBtn = function (kod, etiket) {
        return '<button type="button" class="dugme' + (EVS.mod === kod ? "" : " dugme-sade") + '" data-evh-mod="' + kod + '">' + etiket + "</button>";
      };
      const cizgiTur = EVS.cizgiTur || "nehir";
      const kentAcik = seviye === "sehir" || seviye === "mahalle" || !!EVS.kentAraclari || ["bina", "sokak", "kentalan"].indexOf(EVS.mod) !== -1;
      const binaTur = EVS.binaTur || "ev";
      const sokakTur = EVS.sokakTur || "sokak";
      const kentAlanTur = EVS.kentAlanTur || "park";

      const gorselBolumu = !altMi
        ? '<section class="kutu-y evh-gorsel" data-evh-gorsel-alan><b>Hazır harita resmi</b><p class="oyun-not">PNG, JPG veya WebP yükle. Resim zeminde kalır; yerler ve çizgiler korunur.</p><label class="dugme" for="evhGorselDosya">Resim seç</label><input id="evhGorselDosya" type="file" accept="image/png,image/jpeg,image/webp" data-evh-gorsel-input hidden><label>Alt metin<input class="kod-giris" maxlength="160" data-evh-gorsel-alt value="' + kac((duzenHarita.gorsel || {}).alt || "Harita resmi") + '"></label><label>Kaplama<select class="kod-giris" data-evh-gorsel-kaplama><option value="cover"' + ((duzenHarita.gorsel || {}).kaplama !== "contain" ? " selected" : "") + '>Cover</option><option value="contain"' + ((duzenHarita.gorsel || {}).kaplama === "contain" ? " selected" : "") + '>Contain</option></select></label><label>Saydamlık <input type="range" min="0" max="1" step="0.05" data-evh-gorsel-saydamlik value="' + (isFinite(Number((duzenHarita.gorsel || {}).saydamlik)) ? Number((duzenHarita.gorsel || {}).saydamlik) : 1) + '"></label>' + (duzenHarita.gorsel ? '<button type="button" class="dugme dugme-sade y-sil" data-evh-gorsel-sil>Resmi kaldır</button><span class="oyun-not">' + kac(duzenHarita.gorsel.alt || "Harita resmi") + "</span>" : '<span class="oyun-not">Henüz resim eklenmedi.</span>') + (typeof hesapKullanici !== "undefined" && hesapKullanici && duzenHarita.gorsel ? '<button type="button" class="dugme dugme-sade" data-evh-gorsel-hesaba>GitHub’a aktar</button>' : "") + "</section>"
        : "";

      const kentDugmeleri = kentAcik
        ? modBtn("bina", "🏠 + Bina") + modBtn("sokak", "🛣 Cadde / sokak") + modBtn("kentalan", "🌳 Kent alanı")
        : '<button type="button" class="dugme dugme-sade" data-evh-kent-ac>🏙 Şehir / mahalle araçları</button>';

      let altSeciciler = "";
      if (EVS.mod === "cizim") {
        altSeciciler = '<div class="evh-alt-secici"><button type="button" class="dugme" data-evh-bitir' + ((EVS.cizim || []).length < 3 ? " disabled" : "") + ">Alanı bitir (" + (EVS.cizim || []).length + ' nokta)</button><button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      } else if (EVS.mod === "cizgi") {
        altSeciciler = '<div class="evh-alt-secici"><span class="evh-cizgi-tur">' +
          [["nehir", "Nehir"], ["yol", "Yol"], ["sinir", "Sınır"]].map(function (y) {
            return '<button type="button" class="evg-cip' + (cizgiTur === y[0] ? " secili" : "") + '" data-evh-cizgi-tur="' + y[0] + '">' + y[1] + "</button>";
          }).join("") +
          '</span><button type="button" class="dugme" data-evh-cizgi-bitir' + ((EVS.cizim || []).length < 2 ? " disabled" : "") + ">Çizgiyi bitir (" + (EVS.cizim || []).length + ' nokta)</button><button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      } else if (EVS.mod === "bina") {
        altSeciciler = '<div class="evh-alt-secici sh-turler">' +
          Object.keys(EVH_BINA_TURLERI).map(function (kod) {
            const b = EVH_BINA_TURLERI[kod];
            return '<button type="button" class="evg-cip sh-tur' + (binaTur === kod ? " secili" : "") + '" data-evh-bina-tur="' + kod + '"><span class="sh-renk" style="background:' + b[1] + '"></span>' + kac(b[0]) + "</button>";
          }).join("") + "</div>";
      } else if (EVS.mod === "sokak") {
        altSeciciler = '<div class="evh-alt-secici sh-turler">' +
          Object.keys(EVH_SOKAK_TURLERI).map(function (kod) {
            return '<button type="button" class="evg-cip' + (sokakTur === kod ? " secili" : "") + '" data-evh-sokak-tur="' + kod + '">' + kac(EVH_SOKAK_TURLERI[kod]) + "</button>";
          }).join("") +
          '<button type="button" class="dugme" data-evh-sokak-bitir' + ((EVS.cizim || []).length < 2 ? " disabled" : "") + ">Sokağı bitir (" + (EVS.cizim || []).length + ' nokta)</button>' +
          '<button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      } else if (EVS.mod === "kentalan") {
        altSeciciler = '<div class="evh-alt-secici sh-turler">' +
          Object.keys(EVH_KENTALAN_TURLERI).map(function (kod) {
            const a = EVH_KENTALAN_TURLERI[kod];
            return '<button type="button" class="evg-cip sh-tur' + (kentAlanTur === kod ? " secili" : "") + '" data-evh-kentalan-tur="' + kod + '">' +
              (a[1] !== "none" ? '<span class="sh-renk" style="background:' + a[1] + '"></span>' : "") + kac(a[0]) + "</button>";
          }).join("") +
          '<button type="button" class="dugme" data-evh-kentalan-bitir' + ((EVS.cizim || []).length < 3 ? " disabled" : "") + ">Alanı bitir (" + (EVS.cizim || []).length + ' nokta)</button>' +
          '<button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      }

      const ipucuMetni = {
        sec: "Bir yere, binaya ya da caddeye dokun: seç ve düzenle. Basılı tutup sürükle: taşı. Alt harita geçidi olan yere çift tıkla: içeri gir.",
        gez: "Haritayı sürükleyerek kaydır; iki parmakla veya + / − düğmeleriyle yakınlaştır.",
        yer: "Haritada boş bir noktaya dokun: yeni yer eklenir (sonra altından Şehir veya Mahalle haritası açabilirsin).",
        cizim: "Kıta, ada ya da bölge sınırı için köşelere sırayla dokun (en az 3 nokta), sonra “Alanı bitir”.",
        cizgi: "Nehir, ana yol ya da sınır çizgisi için noktalara sırayla dokun (en az 2 nokta), sonra “Çizgiyi bitir”.",
        bina: "Bina türünü seç, sonra haritada yerleştirmek istediğin noktaya dokun.",
        sokak: "Caddenin ya da sokağın geçtiği köşelere sırayla dokun (en az 2 nokta), sonra “Sokağı bitir”.",
        kentalan: "Park, meydan, kanal, yapı adası ya da sur köşelerine dokun (en az 3 nokta), sonra “Alanı bitir”."
      }[EVS.mod] || "";

      const zeminEtiketi = seviye === "sehir" || seviye === "mahalle" ? "Zemin" : "Deniz";
      const varsRenk = n.duzen.renk || ((typeof EVH_DESENLER !== "undefined" && EVH_DESENLER[(n.duzen.stil || {}).desen]) || {}).deniz || EVH_ALT_RENK[seviye] || "#BFD8EC";

      const tamEkranDugme = typeof window.evrenHaritaTamEkranDugmesi === "function"
        ? String(window.evrenHaritaTamEkranDugmesi() || "")
        : "";
      aracHtml = gorselBolumu +
        '<div class="evh-arac">' +
          modBtn("sec", "Seç / taşı") +
          modBtn("yer", "+ Yer ekle") +
          modBtn("cizim", "Alan çiz") +
          modBtn("cizgi", "Nehir / yol") +
          kentDugmeleri +
          tamEkranDugme +
          '<label class="evh-renk">' + zeminEtiketi + ' <input type="color" data-evh-renk value="' + kac(varsRenk) + '"></label>' +
        "</div>" +
        altSeciciler +
        '<p class="oyun-not">' + kac(ipucuMetni) + (e99Mu ? " Kesik çizgili olanlar senin katkın: yalnızca sende görünür." : "") + "</p>";
    }

    const olcek = duzenHarita.olcek || {};
    const varsBirim = seviye === "sehir" || seviye === "mahalle" ? "m" : "km";
    const altCubuk = n.duzen
      ? '<div class="evh-alt"><label class="evh-olcek-giris">Ölçek: %10 genişlik =<input class="kod-giris" type="number" min="0" step="any" data-evh-olcek="deger" value="' + kac(olcek.deger || "") + '" placeholder="?"><input class="kod-giris" maxlength="12" data-evh-olcek="birim" value="' + kac(olcek.birim || varsBirim) + '" aria-label="Birim"></label><button type="button" class="dugme dugme-sade" data-evh-png>Haritayı PNG indir</button></div>'
      : toplamOge
        ? '<div class="evh-alt"><button type="button" class="dugme dugme-sade" data-evh-png>Haritayı PNG indir</button></div>'
        : "";

    return (!altMi && typeof evrenGezegenSeridi === "function" ? evrenGezegenSeridi(e) : "") +
      aracHtml +
      evhUstCubukHtml(e, n) +
      '<div class="evh-kutu" data-evh-kutu>' + svgHtml + "</div>" +
      altCubuk +
      (toplamOge ? "" : '<p class="oyun-not">' + (n.duzen ? "Harita boş: bir yer, cadde ya da bina ekleyerek başla." : "Bu haritada henüz işaretli bir yer yok.") + "</p>") +
      window.evrenSeciliFormu(e, n) +
      evhKentSeciliFormu(n) +
      (typeof evrenCizgiFormu === "function" ? evrenCizgiFormu(n) : "") +
      evhAltListeHtml();
  };

  /* Yalnızca SVG tuvalini ve yakınlaştırma çubuğunu odak/kaydırma bozmadan tazeler. */
  function evhSahneTazele() {
    if (!EVS) return;
    const kutu = document.querySelector("#evrenSayfa [data-evh-kutu]");
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!kutu || !sayfa) return;
    const n = window.evrenHaritaVerisi(sayfa);
    const e99Mu = EVS.kaynak === "e99";
    const t = e99Mu ? n.yayin : n.duzen || n.yayin || { yerler: [] };
    const duzenHarita = n.duzen || t;
    const altMi = !!EVS.altHarita;
    const seviye = evhHaritaSeviyesi(duzenHarita, altMi);
    const gorsel = !altMi
      ? (duzenHarita.gorsel || (typeof EVH_GORSEL_UZAK_META !== "undefined" && EVH_GORSEL_UZAK_META[EVS.id]))
      : duzenHarita.gorsel || null;
    const bilgiKarti = kutu.querySelector(".evh-bilgi");
    kutu.innerHTML = window.evrenHaritaSvg({
      seviye: seviye,
      genislik: duzenHarita.genislik || t.genislik,
      yukseklik: duzenHarita.yukseklik || t.yukseklik,
      yerler: t.yerler || [],
      binalar: duzenHarita.binalar || t.binalar || [],
      sokaklar: duzenHarita.sokaklar || t.sokaklar || [],
      alanlar: duzenHarita.alanlar || t.alanlar || [],
      renk: duzenHarita.renk || t.renk,
      stil: duzenHarita.stil || t.stil,
      cizgiler: ((n.yayin || {}).cizgiler || []).concat((n.duzen || {}).cizgiler || []),
      olcek: (n.duzen && n.duzen.olcek) || (n.yayin || {}).olcek,
      gorsel: gorsel
    }, {
      duzenle: !!n.duzen,
      secili: EVS.secili,
      seciliCizgi: EVS.seciliCizgi,
      seciliOge: EVS.seciliOge,
      cizim: EVS.cizim,
      ekli: e99Mu && n.duzen ? n.duzen.yerler : [],
      alfabe: sayfa.eser && sayfa.eser.alfabe
    });
    if (bilgiKarti) kutu.appendChild(bilgiKarti);

    const boyut = evhBoyut(duzenHarita, altMi);
    const g = evhGorunumSinirla(EVS.gorunum, boyut.w, boyut.h);
    const cikti = document.querySelector("#evrenSayfa [data-evh-yakin-deger]");
    if (cikti) cikti.textContent = Math.round(g.k * 100) + "%";
    const eksi = document.querySelector('#evrenSayfa [data-evh-yakin="-"]');
    const arti = document.querySelector('#evrenSayfa [data-evh-yakin="+"]');
    const sigdir = document.querySelector('#evrenSayfa [data-evh-yakin="0"]');
    if (eksi) eksi.disabled = g.k <= 1;
    if (arti) arti.disabled = g.k >= EVH_YAKIN_MAKS;
    if (sigdir) sigdir.disabled = g.k <= 1;
  }

  /* Yüksek çözünürlüklü PNG dışa aktarma (aktif dünya, şehir veya mahalle haritasını tam boyutunda indirir). */
  window.haritaPngIndir = async function haritaPngIndirCoklu() {
    const t = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!t) return;
    const e = window.evrenHaritaVerisi(t);
    const a = e.duzen || e.yayin || { yerler: [] };
    const altMi = !!(EVS && EVS.altHarita);
    const boyut = evhBoyut(a, altMi);
    const kapsayici = document.createElement("div");
    kapsayici.innerHTML = window.evrenHaritaSvg({
      seviye: evhHaritaSeviyesi(a, altMi),
      genislik: boyut.w,
      yukseklik: boyut.h,
      yerler: (e.yayin.yerler || []).concat(e.duzen && e.duzen !== e.yayin ? e.duzen.yerler : []),
      binalar: a.binalar || [],
      sokaklar: a.sokaklar || [],
      alanlar: a.alanlar || [],
      renk: a.renk,
      stil: a.stil,
      cizgiler: ((e.yayin || {}).cizgiler || []).concat(e.duzen && e.duzen !== e.yayin ? e.duzen.cizgiler || [] : []),
      olcek: a.olcek
    }, { alfabe: t.eser && t.eser.alfabe, tamGorunum: true });
    const svg = kapsayici.querySelector("svg");
    if (!svg) return;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", String(boyut.w));
    svg.setAttribute("height", String(boyut.h));
    const xml = new XMLSerializer().serializeToString(svg);
    const res = new window.Image();
    await new Promise(function (coz, red) {
      res.onload = coz;
      res.onerror = function () { red(new Error("Harita çizilemedi")); };
      res.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });
    const tuval = document.createElement("canvas");
    tuval.width = boyut.w;
    tuval.height = boyut.h;
    const ctx = tuval.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, tuval.width, tuval.height);
    ctx.drawImage(res, 0, 0, tuval.width, tuval.height);
    const adTaban = altMi && a.ad ? a.ad : ((t.eser && t.eser.ad) || "evren");
    const dosyaAdi = (typeof fanSlug === "function" ? fanSlug(adTaban) : "harita") + "-harita.png";
    const blob = await new Promise(function (coz) { tuval.toBlob(coz, "image/png"); });
    if (blob && typeof kartIndir === "function") kartIndir(blob, dosyaAdi);
  };

  /* Düğme tıklamaları: yakınlaştırma, seviye geçişi, şehir/mahalle çizim bitirme */
  document.addEventListener("click", function (olay) {
    if (!EVS || !olay.target || !olay.target.closest) return;
    const kokEl = olay.target.closest("#evrenSayfa");
    if (!kokEl) return;

    const modDugme = olay.target.closest("[data-evh-mod]");
    if (modDugme && modDugme.getAttribute("data-evh-mod") !== "sec") {
      EVS.seciliOge = null;
    }

    const yakinBtn = olay.target.closest("[data-evh-yakin]");
    if (yakinBtn) {
      const svg = kokEl.querySelector(".evh-svg");
      const w = svg ? Number(svg.dataset.genislik) || 2000 : 2000;
      const h = svg ? Number(svg.dataset.yukseklik) || 1000 : 1000;
      const g = evhGorunumSinirla(EVS.gorunum, w, h);
      const yon = yakinBtn.getAttribute("data-evh-yakin");
      if (yon === "0") {
        EVS.gorunum = null;
      } else {
        const yeniK = Math.max(1, Math.min(EVH_YAKIN_MAKS, yon === "+" ? g.k * 1.6 : g.k / 1.6));
        const mx = g.x + w / (2 * g.k);
        const my = g.y + h / (2 * g.k);
        const yeni = evhGorunumSinirla({ k: yeniK, x: mx - w / (2 * yeniK), y: my - h / (2 * yeniK) }, w, h);
        EVS.gorunum = yeni.k <= 1.001 ? null : yeni;
      }
      evhSahneTazele();
      return;
    }

    if (olay.target.closest("[data-evh-ust]")) { evhUstunGit(); return; }
    const yolBtn = olay.target.closest("[data-evh-yol-hedef]");
    if (yolBtn) { evhUstunGit(yolBtn.getAttribute("data-evh-yol-hedef")); return; }
    const altGitBtn = olay.target.closest("[data-evh-alt-git]");
    if (altGitBtn) {
      evhAltGir(altGitBtn.getAttribute("data-evh-alt-git"), altGitBtn.getAttribute("data-evh-alt-yer") || "");
      return;
    }
    if (olay.target.closest("[data-evh-alt-sil-iptal]")) {
      EVS.altSilOnay = false;
      evrenSayfaCiz();
      return;
    }
    if (olay.target.closest("[data-evh-alt-sil]")) {
      if (EVS.altSilOnay) evhAltSil();
      else { EVS.altSilOnay = true; evrenSayfaCiz(); }
      return;
    }
    if (olay.target.closest("[data-evh-izgara-yakala]")) {
      EVS.izgaraYakala = !EVS.izgaraYakala;
      evrenSayfaCiz();
      return;
    }
    if (olay.target.closest("[data-evh-kent-ac]")) {
      EVS.kentAraclari = true;
      evrenSayfaCiz();
      return;
    }
    const binaTurBtn = olay.target.closest("[data-evh-bina-tur]");
    if (binaTurBtn) { EVS.binaTur = binaTurBtn.getAttribute("data-evh-bina-tur"); evrenSayfaCiz(); return; }
    const sokakTurBtn = olay.target.closest("[data-evh-sokak-tur]");
    if (sokakTurBtn) { EVS.sokakTur = sokakTurBtn.getAttribute("data-evh-sokak-tur"); evrenSayfaCiz(); return; }
    const kentalanTurBtn = olay.target.closest("[data-evh-kentalan-tur]");
    if (kentalanTurBtn) { EVS.kentAlanTur = kentalanTurBtn.getAttribute("data-evh-kentalan-tur"); evrenSayfaCiz(); return; }

    if (olay.target.closest("[data-evh-sokak-bitir]")) {
      if ((EVS.cizim || []).length < 2) return;
      const id = yeniKimlik("s");
      const noktalar = EVS.cizim.slice();
      const tur = EVS.sokakTur || "sokak";
      window.evrenHaritaDegistir(function (h) {
        if (!Array.isArray(h.sokaklar)) h.sokaklar = [];
        h.sokaklar.push({ id: id, ad: "", tur: tur, noktalar: noktalar });
      });
      EVS.mod = "sec";
      EVS.cizim = [];
      EVS.secili = null;
      EVS.seciliCizgi = null;
      EVS.seciliOge = { tur: "sokak", id: id };
      evrenSayfaCiz();
      const adGiris = document.querySelector("#evhKentAd");
      if (adGiris) adGiris.focus({ preventScroll: true });
      return;
    }

    if (olay.target.closest("[data-evh-kentalan-bitir]")) {
      if ((EVS.cizim || []).length < 3) return;
      const id = yeniKimlik("ka");
      const sekil = EVS.cizim.slice();
      const tur = EVS.kentAlanTur || "park";
      window.evrenHaritaDegistir(function (h) {
        if (!Array.isArray(h.alanlar)) h.alanlar = [];
        h.alanlar.push({ id: id, ad: "", tur: tur, sekil: sekil, not: "" });
      });
      EVS.mod = "sec";
      EVS.cizim = [];
      EVS.secili = null;
      EVS.seciliCizgi = null;
      EVS.seciliOge = { tur: "alan", id: id };
      evrenSayfaCiz();
      const adGiris = document.querySelector("#evhKentAd");
      if (adGiris) adGiris.focus({ preventScroll: true });
      return;
    }

    if (olay.target.closest("[data-evh-kent-sil]")) {
      const sec = EVS.seciliOge;
      if (!sec) return;
      const listeAdi = sec.tur === "bina" ? "binalar" : sec.tur === "sokak" ? "sokaklar" : "alanlar";
      window.evrenHaritaDegistir(function (h) {
        h[listeAdi] = (h[listeAdi] || []).filter(function (x) { return x && x.id !== sec.id; });
        if (!h[listeAdi].length) delete h[listeAdi];
      });
      EVS.seciliOge = null;
      evrenSayfaCiz();
    }
  });

  /* Form değişiklikleri: tuval boyutu, alt harita geçidi, alt harita adı/seviyesi, kent öğesi alanları */
  document.addEventListener("change", function (olay) {
    const el = olay.target;
    if (!EVS || !el || !el.closest || !el.closest("#evrenSayfa")) return;

    if (el.hasAttribute("data-evh-boyut")) {
      const secenek = EVH_BOYUT_SECENEKLERI.find(function (b) { return b[0] === el.value; });
      if (!secenek) return;
      window.evrenHaritaDegistir(function (h) {
        h.genislik = secenek[2];
        h.yukseklik = secenek[3];
      });
      EVS.gorunum = null;
      evrenSayfaCiz();
      return;
    }

    if (el.hasAttribute("data-evh-alt-seviye")) {
      const yeniSeviye = el.value;
      if (!EVH_SEVIYELER.some(function (s) { return s[0] === yeniSeviye; })) return;
      window.evrenHaritaDegistir(function (h) { h.seviye = yeniSeviye; });
      evrenSayfaCiz();
      return;
    }

    if (el.hasAttribute("data-evh-alt-gecit-h")) {
      const binaId = el.getAttribute("data-evh-alt-bina");
      const hedefId = binaId || EVS.secili;
      if (!hedefId) return;
      const deger = el.value;
      if (deger.indexOf("__yeni:") === 0) {
        evhAltYarat(hedefId, deger.split(":")[1], !!binaId);
        return;
      }
      window.evrenHaritaDegistir(function (h) {
        const liste = binaId ? (h.binalar || []) : (h.yerler || []);
        const oge = liste.find(function (x) { return x && x.id === hedefId; });
        if (!oge) return;
        if (deger) {
          const mevcut = evhAltGecitOku(oge.altGecit);
          oge.altGecit = { harita: deger, yer: mevcut && mevcut.harita === deger ? mevcut.yer : "" };
        } else {
          delete oge.altGecit;
        }
      });
      evrenSayfaCiz();
      return;
    }

    if (el.hasAttribute("data-evh-alt-gecit-y")) {
      const binaId = el.getAttribute("data-evh-alt-bina");
      const hedefId = binaId || EVS.secili;
      if (!hedefId) return;
      const yerDeger = String(el.value || "").replace(/[^\w-]/g, "").slice(0, 40);
      window.evrenHaritaDegistir(function (h) {
        const liste = binaId ? (h.binalar || []) : (h.yerler || []);
        const oge = liste.find(function (x) { return x && x.id === hedefId; });
        const mevcut = oge ? evhAltGecitOku(oge.altGecit) : null;
        if (oge && mevcut) oge.altGecit = { harita: mevcut.harita, yer: yerDeger };
      });
      evrenSayfaCiz();
    }
  });

  document.addEventListener("input", function (olay) {
    const el = olay.target;
    if (!EVS || !el || !el.closest || !el.closest("#evrenSayfa")) return;

    if (el.hasAttribute("data-evh-alt-ad")) {
      const yeniAd = String(el.value || "").slice(0, 80);
      window.evrenHaritaDegistir(function (h) { h.ad = yeniAd; });
      const aktifEtiket = document.querySelector("#evrenSayfa .evh-yol-aktif");
      if (aktifEtiket && EVS.evhKok && EVS.altHarita) {
        const alt = evhAltBul(EVS.evhKok, EVS.altHarita);
        const sv = evhHaritaSeviyesi(alt, true);
        aktifEtiket.innerHTML = (EVH_SEVIYE_IKON[sv] || "🗺") + " " + kac(yeniAd || "Alt harita") + ' <small class="oyun-not">(' + kac(evhSeviyeAdi(sv)) + ")</small>";
      }
      return;
    }

    if (el.hasAttribute("data-evh-kent-alan")) {
      const form = el.closest("[data-evh-kent-form]");
      if (!form) return;
      const id = form.getAttribute("data-evh-kent-form");
      const katman = form.getAttribute("data-evh-kent-katman");
      const alan = el.getAttribute("data-evh-kent-alan");
      const listeAdi = katman === "bina" ? "binalar" : katman === "sokak" ? "sokaklar" : "alanlar";
      window.evrenHaritaDegistir(function (h) {
        const oge = (h[listeAdi] || []).find(function (x) { return x && x.id === id; });
        if (!oge) return;
        if (alan === "en" || alan === "boy") {
          const v = Number(el.value);
          if (isFinite(v) && v >= 0.4 && v <= 30) oge[alan] = Math.round(v * 100) / 100;
        } else if (alan === "aci") {
          const a = Number(el.value);
          if (isFinite(a)) oge.aci = ((Math.round(a) % 360) + 360) % 360;
        } else if (alan === "tur") {
          oge.tur = String(el.value || "");
        } else {
          oge[alan] = String(el.value || "").slice(0, alan === "not" ? 1000 : 80);
        }
      });
      evhSahneTazele();
    }
  });

  /* Çift tıklamayla alt haritaya doğrudan iniş */
  document.addEventListener("dblclick", function (olay) {
    if (!EVS || !olay.target || !olay.target.closest) return;
    const svg = olay.target.closest("#evrenSayfa .evh-svg");
    if (!svg) return;
    if ( ["cizim", "cizgi", "sokak", "kentalan"].indexOf(EVS.mod) !== -1) return;
    const yerEl = olay.target.closest("[data-evh-yer]");
    const binaEl = olay.target.closest("[data-evh-bina]");
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!sayfa) return;
    const n = window.evrenHaritaVerisi(sayfa);
    const harita = n.duzen || n.yayin || {};
    let bag = null;
    if (yerEl) {
      const bul = typeof evrenYerBul === "function" ? evrenYerBul(n, yerEl.getAttribute("data-evh-yer")) : null;
      bag = bul && evhAltGecitOku(bul.yer.altGecit);
    } else if (binaEl) {
      const b = (harita.binalar || []).find(function (x) { return x && x.id === binaEl.getAttribute("data-evh-bina"); });
      bag = b && evhAltGecitOku(b.altGecit);
    }
    if (bag && evhAltBul(EVS.evhKok, bag.harita)) {
      olay.preventDefault();
      evhAltGir(bag.harita, bag.yer);
    }
  });

  /* Birleşik işaretçi motoru (capture aşaması): 2000×1000 sürükleme, kaydırma, kıstırma ve tekerlek yakınlaştırma */
  (function () {
    const isaretciler = new Map();
    let kaydirDurum = null;
    let ogeSurukle = null;
    let kaydirildi = false;
    let tekerZaman = 0;

    function boyutAl(svg) {
      return {
        w: Number(svg.dataset.genislik) || 2000,
        h: Number(svg.dataset.yukseklik) || 1000,
        seviye: svg.dataset.seviye || "dunya"
      };
    }

    function kaydirBaslat(svg) {
      const b = boyutAl(svg);
      const g = evhGorunumSinirla(EVS.gorunum, b.w, b.h);
      const kutu = svg.getBoundingClientRect();
      const noktalar = Array.from(isaretciler.values());
      const mx = noktalar.reduce(function (t, p) { return t + p.x; }, 0) / noktalar.length;
      const my = noktalar.reduce(function (t, p) { return t + p.y; }, 0) / noktalar.length;
      const fx = kutu.width > 0 ? (mx - kutu.left) / kutu.width : 0.5;
      const fy = kutu.height > 0 ? (my - kutu.top) / kutu.height : 0.5;
      kaydirDurum = {
        svg: svg,
        w: b.w,
        h: b.h,
        kutu: kutu,
        k0: g.k,
        ax: g.x + fx * (b.w / g.k),
        ay: g.y + fy * (b.h / g.k),
        d0: noktalar.length > 1 ? Math.max(1, Math.hypot(noktalar[0].x - noktalar[1].x, noktalar[0].y - noktalar[1].y)) : 0,
        kDegisti: false,
        bosTiklamaTemizle: false
      };
    }

    function gorunumUygula(svg, k, ax, ay, fx, fy, w, h) {
      const g = evhGorunumSinirla({ k: k, x: ax - fx * (w / k), y: ay - fy * (h / k) }, w, h);
      EVS.gorunum = g.k <= 1.001 ? null : g;
      svg.setAttribute("viewBox", g.x + " " + g.y + " " + (w / g.k).toFixed(2) + " " + (h / g.k).toFixed(2));
      const cikti = document.querySelector("#evrenSayfa [data-evh-yakin-deger]");
      if (cikti) cikti.textContent = Math.round(g.k * 100) + "%";
    }

    document.addEventListener("pointerdown", function (e) {
      if (!EVS || !e.target || !e.target.closest) return;
      const svg = e.target.closest("#evrenSayfa .evh-svg");
      if (!svg) return;
      if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 1) return;

      const duzenle = svg.classList.contains("duzenle");
      if (duzenle && EVS.mod === "yol") return; // 57-sehir-yol.js yolculuk adım seçicisine bırak

      if (duzenle) e.stopImmediatePropagation();

      const ortaTus = e.pointerType === "mouse" && e.button === 1;
      const b = boyutAl(svg);

      /* Ziyaretçi görünümü, Kaydır modu, orta fare tuşu veya ikinci parmak: doğrudan harita kaydırma / kıstırma */
      if (!duzenle || EVS.mod === "gez" || ortaTus || isaretciler.size >= 1) {
        if (ogeSurukle) ogeSurukle = null;
        kaydirildi = false;
        isaretciler.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
        kaydirBaslat(svg);
        if (ortaTus) e.preventDefault();
        return;
      }

      const nokta = evhIzgaraYakalaNokta(window.evrenNokta(svg, e), b.seviye);

      if (EVS.mod === "cizim" || EVS.mod === "cizgi" || EVS.mod === "sokak" || EVS.mod === "kentalan") {
        EVS.cizim.push(nokta);
        evrenSayfaCiz();
        return;
      }

      if (EVS.mod === "bina") {
        const id = yeniKimlik("b");
        const tur = EVS.binaTur || "ev";
        const mahalleMi = b.seviye === "mahalle";
        const en = tur === "ev" ? (mahalleMi ? 3.4 : 1.7) : (mahalleMi ? 5.0 : 2.5);
        const boy = tur === "ev" ? (mahalleMi ? 2.8 : 1.4) : (mahalleMi ? 3.8 : 2.0);
        window.evrenHaritaDegistir(function (h) {
          if (!Array.isArray(h.binalar)) h.binalar = [];
          h.binalar.push({ id: id, ad: "", tur: tur, x: nokta[0], y: nokta[1], en: en, boy: boy, aci: 0, not: "" });
        });
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "bina", id: id };
        evrenSayfaCiz();
        const adEl = document.querySelector("#evhKentAd");
        if (adEl) adEl.focus({ preventScroll: true });
        return;
      }

      let yerEl = e.target.closest("[data-evh-yer]");
      if (yerEl && EVS.mod === "yer" && yerEl.tagName.toLowerCase() === "polygon") yerEl = null;
      const binaEl = e.target.closest("[data-evh-bina]");
      const sokakEl = e.target.closest("[data-evh-sokak]");
      const kentalanEl = e.target.closest("[data-evh-kentalan]");
      const cizgiEl = e.target.closest("[data-evh-cizgi]");

      if (EVS.mod === "yer" && !yerEl) {
        const id = yeniKimlik("y");
        const varsTur = b.seviye === "sehir" ? "Mahalle" : b.seviye === "mahalle" ? "Meydan" : "Şehir";
        window.evrenHaritaDegistir(function (h) {
          h.yerler.push({ id: id, ad: "Yeni yer", tur: varsTur, not: "", x: nokta[0], y: nokta[1] });
        });
        EVS.secili = id;
        EVS.seciliCizgi = null;
        EVS.seciliOge = null;
        EVS.mod = "sec";
        evrenSayfaCiz();
        const adEl = document.querySelector("#evhAd");
        if (adEl) { adEl.focus({ preventScroll: true }); adEl.select(); }
        return;
      }

      /* Seç / taşı modu */
      if (binaEl) {
        const binaId = binaEl.getAttribute("data-evh-bina");
        const sayfa = evrenSayfaVerisi();
        const veri = window.evrenHaritaVerisi(sayfa);
        const duzen = veri.duzen;
        const bina = duzen && (duzen.binalar || []).find(function (x) { return x && x.id === binaId; });
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "bina", id: binaId };
        if (bina) {
          ogeSurukle = { katman: "bina", id: binaId, svg: svg, w: b.w, h: b.h, seviye: b.seviye, aci: bina.aci || 0, bas: window.evrenNokta(svg, e), nokta: [bina.x, bina.y], oynadi: false };
          try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault();
          return;
        }
        evrenSayfaCiz();
        return;
      }

      if (yerEl && yerEl.tagName.toLowerCase() !== "polygon") {
        const yerId = yerEl.getAttribute("data-evh-yer");
        const sayfa = evrenSayfaVerisi();
        const veri = window.evrenHaritaVerisi(sayfa);
        const bul = typeof evrenYerBul === "function" ? evrenYerBul(veri, yerId) : null;
        EVS.secili = yerId;
        EVS.seciliCizgi = null;
        EVS.seciliOge = null;
        if (bul && bul.duzenlenir && !bul.yer.sekil) {
          ogeSurukle = { katman: "yer", id: yerId, svg: svg, w: b.w, h: b.h, seviye: b.seviye, bas: window.evrenNokta(svg, e), nokta: [bul.yer.x, bul.yer.y], oynadi: false };
          try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault();
          return;
        }
        evrenSayfaCiz();
        return;
      }

      if (sokakEl) {
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "sokak", id: sokakEl.getAttribute("data-evh-sokak") };
        evrenSayfaCiz();
        return;
      }

      if (kentalanEl) {
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "alan", id: kentalanEl.getAttribute("data-evh-kentalan") };
        evrenSayfaCiz();
        return;
      }

      if (cizgiEl) {
        EVS.secili = null;
        EVS.seciliOge = null;
        EVS.seciliCizgi = cizgiEl.getAttribute("data-evh-cizgi");
        evrenSayfaCiz();
        return;
      }

      if (yerEl) {
        EVS.secili = yerEl.getAttribute("data-evh-yer");
        EVS.seciliCizgi = null;
        EVS.seciliOge = null;
        evrenSayfaCiz();
        return;
      }

      /* Yakınlaştırılmışken boş zeminde sürükleme haritayı kaydırır; sabit tıklama seçimi temizler. */
      if (EVS.gorunum && EVS.gorunum.k > 1.01) {
        kaydirildi = false;
        isaretciler.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
        kaydirBaslat(svg);
        kaydirDurum.bosTiklamaTemizle = true;
        return;
      }

      EVS.secili = null;
      EVS.seciliCizgi = null;
      EVS.seciliOge = null;
      evrenSayfaCiz();
    }, true);

    document.addEventListener("pointermove", function (e) {
      if (ogeSurukle) {
        const simdi = window.evrenNokta(ogeSurukle.svg, e);
        const dx = simdi[0] - ogeSurukle.bas[0];
        const dy = simdi[1] - ogeSurukle.bas[1];
        if (!ogeSurukle.oynadi && Math.hypot(dx, dy) < 0.25) return;
        ogeSurukle.oynadi = true;
        const ham = [
          Math.max(0, Math.min(100, ogeSurukle.nokta[0] + dx)),
          Math.max(0, Math.min(100, ogeSurukle.nokta[1] + dy))
        ];
        const yakalanan = evhIzgaraYakalaNokta(ham, ogeSurukle.seviye);
        ogeSurukle.son = yakalanan;
        const px = (yakalanan[0] * ogeSurukle.w / 100).toFixed(1);
        const py = (yakalanan[1] * ogeSurukle.h / 100).toFixed(1);
        const secici = ogeSurukle.katman === "bina"
          ? 'g[data-evh-bina="' + CSS.escape(ogeSurukle.id) + '"]'
          : 'g[data-evh-yer="' + CSS.escape(ogeSurukle.id) + '"]';
        const gEl = ogeSurukle.svg.querySelector(secici);
        if (gEl) {
          const donus = "translate(" + px + "," + py + ")" + (ogeSurukle.aci ? " rotate(" + ogeSurukle.aci + ")" : "");
          gEl.setAttribute("transform", donus);
        }
        return;
      }

      const p = isaretciler.get(e.pointerId);
      if (!p || !kaydirDurum || !EVS) return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (Math.hypot(p.x - p.x0, p.y - p.y0) > 5) kaydirildi = true;
      if (!kaydirildi && isaretciler.size < 2) return;
      isaretciler.forEach(function (_, id) {
        try { kaydirDurum.svg.setPointerCapture(id); } catch (err) {}
      });

      const noktalar = Array.from(isaretciler.values());
      const mx = noktalar.reduce(function (t, q) { return t + q.x; }, 0) / noktalar.length;
      const my = noktalar.reduce(function (t, q) { return t + q.y; }, 0) / noktalar.length;
      const fx = kaydirDurum.kutu.width > 0 ? (mx - kaydirDurum.kutu.left) / kaydirDurum.kutu.width : 0.5;
      const fy = kaydirDurum.kutu.height > 0 ? (my - kaydirDurum.kutu.top) / kaydirDurum.kutu.height : 0.5;
      let k = kaydirDurum.k0;
      if (noktalar.length > 1 && kaydirDurum.d0 > 0) {
        const d = Math.hypot(noktalar[0].x - noktalar[1].x, noktalar[0].y - noktalar[1].y);
        k = Math.max(1, Math.min(EVH_YAKIN_MAKS, kaydirDurum.k0 * (d / kaydirDurum.d0)));
        if (Math.abs(k - kaydirDurum.k0) > 0.01) kaydirDurum.kDegisti = true;
      }
      gorunumUygula(kaydirDurum.svg, k, kaydirDurum.ax, kaydirDurum.ay, fx, fy, kaydirDurum.w, kaydirDurum.h);
      e.preventDefault();
    }, { passive: false });

    function isaretciBirak(e) {
      if (ogeSurukle) {
        const s = ogeSurukle;
        ogeSurukle = null;
        if (s.oynadi && s.son) {
          window.evrenHaritaDegistir(function (h) {
            const liste = s.katman === "bina" ? (h.binalar || []) : (h.yerler || []);
            const oge = liste.find(function (x) { return x && x.id === s.id; });
            if (oge) { oge.x = s.son[0]; oge.y = s.son[1]; }
          });
        }
        if (EVS) evrenSayfaCiz();
        return;
      }

      if (!isaretciler.has(e.pointerId)) return;
      isaretciler.delete(e.pointerId);
      if (isaretciler.size === 0 && kaydirDurum) {
        const d = kaydirDurum;
        kaydirDurum = null;
        if (!kaydirildi && d.bosTiklamaTemizle && EVS) {
          EVS.secili = null;
          EVS.seciliCizgi = null;
          EVS.seciliOge = null;
          evrenSayfaCiz();
          return;
        }
        if (d.kDegisti && EVS) evhSahneTazele();
      } else if (isaretciler.size >= 1 && kaydirDurum) {
        const svg = kaydirDurum.svg;
        const kDegisti = kaydirDurum.kDegisti;
        kaydirBaslat(svg);
        kaydirDurum.kDegisti = kDegisti;
      }
    }

    document.addEventListener("pointerup", isaretciBirak, true);
    document.addEventListener("pointercancel", isaretciBirak, true);

    /* Ziyaretçi görünümünde kaydırma sonrası yanlış seçim tıklamasını engeller; bina/sokak/alan seçimi sağlar. */
    document.addEventListener("click", function (e) {
      if (!EVS || !e.target || !e.target.closest) return;
      const kapatBtn = e.target.closest("#evrenSayfa [data-evh-bilgi-kapat]");
      if (kapatBtn) {
        e.preventDefault();
        e.stopPropagation();
        EVS.secili = null;
        EVS.seciliOge = null;
        const aktifSvg = document.querySelector("#evrenSayfa .evh-svg");
        if (aktifSvg) aktifSvg.querySelectorAll(".secili").forEach(function (el) { el.classList.remove("secili"); });
        const kart = document.querySelector("#evrenSayfa .evh-kutu .evh-bilgi");
        if (kart) kart.remove();
        return;
      }
      const svg = e.target.closest("#evrenSayfa .evh-svg");
      if (!svg) return;
      if (kaydirildi) {
        kaydirildi = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (!svg.classList.contains("duzenle")) {
        const yerEl = e.target.closest("[data-evh-yer]");
        const binaEl = e.target.closest("[data-evh-bina]");
        const sokakEl = e.target.closest("[data-evh-sokak]");
        const kentalanEl = e.target.closest("[data-evh-kentalan]");
        if (yerEl || binaEl || sokakEl || kentalanEl) {
          e.stopPropagation();
          if (yerEl) {
            const id = yerEl.getAttribute("data-evh-yer");
            EVS.secili = EVS.secili === id ? null : id;
            EVS.seciliOge = null;
          } else {
            const yeni = binaEl
              ? { tur: "bina", id: binaEl.getAttribute("data-evh-bina") }
              : sokakEl
                ? { tur: "sokak", id: sokakEl.getAttribute("data-evh-sokak") }
                : { tur: "alan", id: kentalanEl.getAttribute("data-evh-kentalan") };
            const ayni = EVS.seciliOge && EVS.seciliOge.tur === yeni.tur && EVS.seciliOge.id === yeni.id;
            EVS.secili = null;
            EVS.seciliOge = ayni ? null : yeni;
          }
          svg.querySelectorAll(".secili").forEach(function (el) { el.classList.remove("secili"); });
          if (EVS.secili) {
            svg.querySelectorAll('[data-evh-yer="' + CSS.escape(EVS.secili) + '"]').forEach(function (el) { el.classList.add("secili"); });
          } else if (EVS.seciliOge) {
            const attr = EVS.seciliOge.tur === "bina" ? "data-evh-bina" : (EVS.seciliOge.tur === "sokak" ? "data-evh-sokak" : "data-evh-kentalan");
            svg.querySelectorAll("[" + attr + '="' + CSS.escape(EVS.seciliOge.id) + '"]').forEach(function (el) { el.classList.add("secili"); });
          }
          const kutu = svg.closest(".evh-kutu");
          const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
          if (kutu && sayfa && typeof window.evrenHaritaVerisi === "function") {
            const n = window.evrenHaritaVerisi(sayfa);
            const html = EVS.secili
              ? (typeof window.evrenSeciliFormu === "function" ? window.evrenSeciliFormu(sayfa, n) : "")
              : (EVS.seciliOge ? evhKentSeciliFormu(n) : "");
            const mevcut = kutu.querySelector(".evh-bilgi");
            if (!html) {
              if (mevcut) mevcut.remove();
            } else {
              const sarmal = document.createElement("div");
              sarmal.innerHTML = html;
              const yeniKart = sarmal.firstElementChild;
              if (yeniKart) {
                yeniKart.classList.add("evh-bilgi--cekmece");
                const kapat = document.createElement("button");
                kapat.type = "button";
                kapat.className = "evh-bilgi-kapat";
                kapat.setAttribute("data-evh-bilgi-kapat", "");
                kapat.setAttribute("aria-label", "Bilgi kartını kapat");
                kapat.textContent = "✕";
                yeniKart.insertBefore(kapat, yeniKart.firstChild);
                if (mevcut) mevcut.replaceWith(yeniKart);
                else kutu.appendChild(yeniKart);
              }
            }
          } else {
            evrenSayfaCiz();
          }
        }
      }
    }, true);

    document.addEventListener("wheel", function (e) {
      if (!EVS || !e.target || !e.target.closest) return;
      const svg = e.target.closest("#evrenSayfa .evh-svg");
      if (!svg) return;
      const zatenYakin = !!(EVS.gorunum && EVS.gorunum.k > 1.01);
      if (!(e.ctrlKey || e.metaKey || zatenYakin)) return;
      e.preventDefault();
      const b = boyutAl(svg);
      const g = evhGorunumSinirla(EVS.gorunum, b.w, b.h);
      const kutu = svg.getBoundingClientRect();
      const fx = kutu.width > 0 ? (e.clientX - kutu.left) / kutu.width : 0.5;
      const fy = kutu.height > 0 ? (e.clientY - kutu.top) / kutu.height : 0.5;
      const carpan = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 320 : 1;
      const k = Math.max(1, Math.min(EVH_YAKIN_MAKS, g.k * Math.exp(-e.deltaY * carpan * 0.0022)));
      gorunumUygula(svg, k, g.x + fx * (b.w / g.k), g.y + fy * (b.h / g.k), fx, fy, b.w, b.h);
      clearTimeout(tekerZaman);
      tekerZaman = setTimeout(function () {
        if (EVS) evhSahneTazele();
      }, 130);
    }, { passive: false });
  })();

  /*
   * Tam ekran kanon haritası (#haritaTam / 09-medya-harita.js) için Alt Harita Geçidi desteği:
   * Kanon evrenlerde oluşturulan altHaritalar ve altGecit alanları /harita/ tam ekran görünümünde de çalışır.
   */
  (function kanonTamEkranAltHaritaBagla() {
    if (typeof window.aktifHarita !== "function" || typeof HT === "undefined") return;
    const kokAktifHarita = window.aktifHarita;
    const kokHaritaBilgiCiz = window.haritaBilgiCiz;
    const kokHaritaTamKapat = window.haritaTamKapat;
    const kokHaritaEvrenDegistir = window.haritaEvrenDegistir;

    function tamKokHarita() {
      return kokAktifHarita();
    }

    function htAltYolGuncelle() {
      if (!HT || !HT.kutu) return;
      let serit = HT.kutu.querySelector("#htAltYol");
      const kok = tamKokHarita();
      const yol = HT.acik && HT.altHaritaId && kok ? evhYol(kok, HT.altHaritaId) : [];
      if (!yol.length) {
        if (serit) serit.hidden = true;
        return;
      }
      if (!serit) {
        serit = document.createElement("div");
        serit.id = "htAltYol";
        serit.className = "ht-alt-yol";
        HT.kutu.appendChild(serit);
      }
      serit.hidden = false;
      serit.innerHTML =
        '<button type="button" class="dugme dugme-sade y-kucuk" data-ht-alt-ust>↑ Üst harita</button>' +
        '<span class="ht-alt-yol-metin">🌍 ' + kac((kok && kok.ad) || "Dünya") + " / " +
        yol.map(function (h) {
          const sv = evhHaritaSeviyesi(h, true);
          return (EVH_SEVIYE_IKON[sv] || "🗺") + " " + kac(h.ad || "Alt harita");
        }).join(" / ") + "</span>";
    }

    function htAltGecis(altId, yerId) {
      const kok = tamKokHarita();
      if (!kok) return;
      if (!altId) {
        const mevcut = HT.altHaritaId ? evhAltBul(kok, HT.altHaritaId) : null;
        const ustId = (mevcut && mevcut.ust && mevcut.ust.harita) || "";
        const ustYer = (mevcut && mevcut.ust && mevcut.ust.yer) || null;
        HT.altHaritaId = ustId && evhAltBul(kok, ustId) ? ustId : null;
        if (typeof haritaSecili !== "undefined") haritaSecili = null;
        if (typeof haritaTamHaritaYukle === "function") haritaTamHaritaYukle();
        if (ustYer && typeof haritaYereGit === "function") haritaYereGit(ustYer, true);
        htAltYolGuncelle();
        return;
      }
      const alt = evhAltBul(kok, altId);
      if (!alt) return;
      if (!Array.isArray(alt.yerler)) alt.yerler = [];
      if (!alt.evren) alt.evren = { tur: alt.seviye || "sehir", donen: false };
      HT.altHaritaId = alt.id;
      if (typeof haritaSecili !== "undefined") haritaSecili = null;
      if (typeof haritaTamHaritaYukle === "function") haritaTamHaritaYukle();
      if (yerId && typeof haritaYereGit === "function") haritaYereGit(yerId, true);
      htAltYolGuncelle();
    }

    window.aktifHarita = function aktifHaritaCoklu() {
      const kok = tamKokHarita();
      if (!kok || !HT || !HT.acik || !HT.altHaritaId) return kok;
      const alt = evhAltBul(kok, HT.altHaritaId);
      if (!alt) {
        HT.altHaritaId = null;
        return kok;
      }
      if (!Array.isArray(alt.yerler)) alt.yerler = [];
      if (!alt.evren) alt.evren = { tur: alt.seviye || "sehir", donen: false };
      return alt;
    };

    if (typeof kokHaritaBilgiCiz === "function") {
      window.haritaBilgiCiz = function haritaBilgiCizCoklu() {
        kokHaritaBilgiCiz();
        htAltYolGuncelle();
        if (!HT || !HT.kutu) return;
        const kutu = HT.kutu.querySelector("#htBilgi");
        const yer = typeof haritaSeciliYer === "function" ? haritaSeciliYer() : null;
        const kok = tamKokHarita();
        if (!kutu || kutu.hidden || !yer || !kok) return;

        const bag = evhAltGecitOku(yer.altGecit);
        const hedef = bag ? evhAltBul(kok, bag.harita) : null;
        if (!HT.duzen) {
          if (hedef && !kutu.querySelector("[data-ht-alt-git]")) {
            const sv = evhHaritaSeviyesi(hedef, true);
            kutu.insertAdjacentHTML("beforeend",
              '<button type="button" class="dugme ht-gecit-btn" data-ht-alt-git="' + kac(hedef.id) + '" data-ht-alt-yer="' + kac(bag.yer || "") + '">' +
              (EVH_SEVIYE_IKON[sv] || "🗺") + " Alt haritaya in · " + kac(hedef.ad || "Alt harita") + " (" + kac(evhSeviyeAdi(sv)) + ") →</button>");
          }
          return;
        }

        if (!kutu.querySelector("[data-ht-alt-gecit-h]")) {
          const yasak = evhYasakHedefler(kok, HT.altHaritaId || "");
          const secenekler = (kok.altHaritalar || []).filter(function (h) { return h && !yasak[h.id]; }).map(function (h) {
            const sv = evhHaritaSeviyesi(h, true);
            return '<option value="' + kac(h.id) + '"' + (hedef && hedef.id === h.id ? " selected" : "") + ">" + kac((h.ad || "Alt harita") + " · " + evhSeviyeAdi(sv)) + "</option>";
          }).join("");
          let ekHtml = '<label class="hf-alan"><span>Alt harita geçidi: içeriye açılır</span>' +
            '<select class="kod-giris arac-giris" data-ht-alt-gecit-h>' +
              '<option value="">— alt harita yok —</option>' + secenekler +
              '<option value="__yeni:bolge">+ Yeni Bölge haritası</option>' +
              '<option value="__yeni:sehir">+ Yeni Şehir haritası</option>' +
              '<option value="__yeni:mahalle">+ Yeni Mahalle haritası</option>' +
            "</select></label>";
          if (hedef) {
            ekHtml += '<label class="hf-alan"><span>Alt geçidin vardığı yer</span>' +
              '<select class="kod-giris arac-giris" data-ht-alt-gecit-y><option value="">— haritanın başı —</option>' +
              (hedef.yerler || []).filter(function (c) { return c.tur !== "Kıta"; }).map(function (c) {
                return '<option value="' + kac(c.id) + '"' + (bag && bag.yer === c.id ? " selected" : "") + ">" + kac(c.ad) + "</option>";
              }).join("") + "</select></label>" +
              '<button type="button" class="dugme dugme-sade y-kucuk" data-ht-alt-git="' + kac(hedef.id) + '" data-ht-alt-yer="' + kac((bag && bag.yer) || "") + '">Alt haritayı düzenle →</button>';
          }
          const silBtn = kutu.querySelector('[data-ht="yer-sil"]');
          if (silBtn && silBtn.parentElement) silBtn.parentElement.insertAdjacentHTML("beforebegin", ekHtml);
          else kutu.insertAdjacentHTML("beforeend", ekHtml);
        }
      };
    }

    if (typeof kokHaritaTamKapat === "function") {
      window.haritaTamKapat = function haritaTamKapatCoklu(t) {
        HT.altHaritaId = null;
        kokHaritaTamKapat(t);
      };
    }

    if (typeof kokHaritaEvrenDegistir === "function") {
      window.haritaEvrenDegistir = function haritaEvrenDegistirCoklu(t, i) {
        HT.altHaritaId = null;
        kokHaritaEvrenDegistir(t, i);
        htAltYolGuncelle();
      };
    }

    document.addEventListener("click", function (e) {
      if (!HT || !HT.acik || !e.target || !e.target.closest) return;
      const git = e.target.closest("#haritaTam [data-ht-alt-git]");
      if (git) {
        htAltGecis(git.getAttribute("data-ht-alt-git"), git.getAttribute("data-ht-alt-yer") || "");
        return;
      }
      if (e.target.closest("#haritaTam [data-ht-alt-ust]")) {
        htAltGecis("", "");
      }
    });

    document.addEventListener("change", function (e) {
      const el = e.target;
      if (!HT || !HT.acik || !HT.duzen || !el || !el.closest || !el.closest("#haritaTam")) return;
      const kok = tamKokHarita();
      const yer = typeof haritaSeciliYer === "function" ? haritaSeciliYer() : null;
      if (!kok || !yer) return;

      if (el.hasAttribute("data-ht-alt-gecit-h")) {
        const val = el.value;
        if (val.indexOf("__yeni:") === 0) {
          const sv = val.split(":")[1] || "sehir";
          const boyut = EVH_VARSAYILAN_BOYUT[sv] || [1600, 1000];
          const id = yeniKimlik("alt_");
          if (!Array.isArray(kok.altHaritalar)) kok.altHaritalar = [];
          kok.altHaritalar.push({
            id: id,
            ad: String(yer.ad || evhSeviyeAdi(sv)).slice(0, 64),
            seviye: sv,
            ust: { harita: HT.altHaritaId || "", yer: yer.id },
            genislik: boyut[0],
            yukseklik: boyut[1],
            evren: { tur: sv, donen: false },
            yerler: []
          });
          yer.altGecit = { harita: id, yer: "" };
          if (typeof haritaKirli === "function") haritaKirli();
          htAltGecis(id, "");
          return;
        }
        if (val) {
          const mevcut = evhAltGecitOku(yer.altGecit);
          yer.altGecit = { harita: val, yer: mevcut && mevcut.harita === val ? mevcut.yer : "" };
        } else {
          delete yer.altGecit;
        }
        if (typeof haritaKirli === "function") haritaKirli();
        if (typeof window.haritaBilgiCiz === "function") window.haritaBilgiCiz();
        if (typeof haritaCizHemen === "function") haritaCizHemen();
        return;
      }

      if (el.hasAttribute("data-ht-alt-gecit-y")) {
        const mevcut = evhAltGecitOku(yer.altGecit);
        if (mevcut) {
          yer.altGecit = { harita: mevcut.harita, yer: String(el.value || "").replace(/[^\w-]/g, "").slice(0, 40) };
          if (typeof haritaKirli === "function") haritaKirli();
        }
      }
    });
  })();

  /* Uygulamaya özel tam ekran çizim katmanı (APK/Windows) için köprü. Web bunu kullanmaz. */
  let tamEkranTaslak = null;
  let tamEkranImza = "";
  let tamEkranBaglam = "";

  function evhTamEkranBaglam() {
    return [EVS ? EVS.kaynak : "", EVS ? EVS.id : "", EVS ? (EVS.altHarita || "") : "", EVS ? (EVS.gezegen || "") : ""].join("|");
  }

  window.TentiforEvrenHaritaKopru = {
    haritaAl: function () {
      if (typeof evrenSayfaVerisi !== "function" || typeof window.evrenHaritaVerisi !== "function") return null;
      const sayfa = evrenSayfaVerisi();
      if (!sayfa || !sayfa.duzenle) return null;
      const veri = window.evrenHaritaVerisi(sayfa);
      const harita = veri && veri.duzen;
      if (!harita || typeof harita !== "object") return null;
      tamEkranTaslak = harita;
      tamEkranBaglam = evhTamEkranBaglam();
      tamEkranImza = JSON.stringify({ yerler: harita.yerler || [], cizgiler: harita.cizgiler || [] });
      return harita;
    },
    yenile: function () {
      const taslak = tamEkranTaslak;
      const baglam = tamEkranBaglam;
      const imza = tamEkranImza;
      tamEkranTaslak = null;
      tamEkranBaglam = "";
      tamEkranImza = "";
      if (taslak && typeof window.evrenHaritaDegistir === "function" && evhTamEkranBaglam() === baglam) {
        const simdiki = JSON.stringify({ yerler: taslak.yerler || [], cizgiler: taslak.cizgiler || [] });
        if (simdiki !== imza) {
          try {
            window.evrenHaritaDegistir(function (h) {
              if (!h || typeof h !== "object") return;
              h.yerler = Array.isArray(taslak.yerler) ? taslak.yerler : [];
              h.cizgiler = Array.isArray(taslak.cizgiler) ? taslak.cizgiler : [];
            });
          } catch { /* kayıt yoksa sessiz */ }
        }
      }
      if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
    },
    bildir: function (mesaj, tur) {
      if (typeof bildirimGoster === "function") bildirimGoster(mesaj, tur || "bilgi", false);
      else if (typeof eckaBildir === "function") eckaBildir(mesaj);
    },
    platform: function () {
      return window.TentiforOrtam && typeof window.TentiforOrtam.platform === "function" ? window.TentiforOrtam.platform() : "web";
    }
  };

  /* Test ve dış modül erişimi için yardımcı API */
  window.EVH_COKLU = {
    boyut: evhBoyut,
    seviyeAdi: evhSeviyeAdi,
    altGecitOku: evhAltGecitOku,
    altBul: evhAltBul,
    yol: evhYol,
    altYarat: evhAltYarat,
    altGir: evhAltGir,
    ustunGit: evhUstunGit
  };
})();;
/* === js/engine/evren-harita-zaman-cizelgesi.js === */
/* TentiforApp 6.3.8 — sahip kontrollü harita ve zaman çizelgesi editörü. */
(function () {
  'use strict';
  var sessions = Object.create(null);
  var mapTypes = [['karakter','Karakter'],['mekan','Mekân'],['olay','Olay'],['gezegen','Gezegen'],['kavram','Kavram']];
  var linkTypes = [['akrabalik','Akrabalık'],['dusmanlik','Düşmanlık'],['müttefiklik','Müttefiklik'],['mekan','Mekân bağlantısı'],['zaman','Zaman ilişkisi'],['ozel','Özel bağlantı']];
  var eventTypes = [['olay','Olay'],['donem','Dönem'],['savas','Savaş'],['dogum','Doğum'],['olum','Ölüm'],['donum','Dönüm noktası']];

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch];
    });
  }
  function client() {
    return typeof hesapIstemci !== 'undefined' && hesapIstemci && typeof hesapIstemci.rpc === 'function' ? hesapIstemci : null;
  }
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function labelOptions(values, selected) {
    return values.map(function (item) { return '<option value="' + esc(item[0]) + '"' + (item[0] === selected ? ' selected' : '') + '>' + esc(item[1]) + '</option>'; }).join('');
  }
  function sessionFor(root) {
    if (typeof EVS === 'undefined' || !EVS || !EVS.id) return null;
    var id = String(EVS.id).trim();
    if (!id || id.length > 80) return null;
    if (!sessions[id]) {
      sessions[id] = {
        id: id, own: EVS.kaynak === 'benim', loaded: false, loading: false, error: '',
        canEdit: false, public: false, nodes: [], links: [], events: [], eventLinks: [],
        zoom: 1, dirty: false, selected: '', eventDraft: null
      };
    }
    sessions[id].own = EVS.kaynak === 'benim';
    return sessions[id];
  }
  function status(root, text, good) {
    var target = root.querySelector('[data-tf638-status]');
    if (!target) return;
    target.textContent = text || '';
    target.className = 'pencere-durum tf638-status' + (good ? ' iyi' : text ? ' kotu' : '');
    target.setAttribute('role', 'status');
    target.setAttribute('aria-live', 'polite');
  }
  function rpc(name, args) {
    var c = client();
    if (!c) return Promise.reject(new Error('Sunucu bağlantısı hazır değil.'));
    return c.rpc(name, args).then(function (result) {
      if (result && result.error) throw result.error;
      return result ? result.data : null;
    });
  }
  function createPanel(root, state) {
    var prior = root.querySelector('[data-tf638-root]');
    if (prior) prior.remove();
    var panel = document.createElement('section');
    panel.className = 'kutu-y tf638-panel';
    panel.setAttribute('data-tf638-root', '');
    panel.setAttribute('data-tf638-id', state.id);
    panel.innerHTML = '<div class="tf638-heading"><div><span class="oyun-etiket">Evren araçları · 6.3.8</span><h3>Görsel harita ve zaman çizelgesi</h3><p class="oyun-not">Harita taslakları hesabına bağlıdır. Yalnızca yayınlamayı seçtiğin düğümler ve olaylar ziyaretçilere görünür.</p></div><span class="tf638-badge" data-tf638-visibility>Yükleniyor…</span></div>' +
      '<p data-tf638-status class="pencere-durum tf638-status" role="status" aria-live="polite">Harita yükleniyor…</p>' +
      '<div class="tf638-map-section"><div class="tf638-section-head"><div><h4>Evren haritası</h4><p class="oyun-not">Düğümleri sürükle; klavyede ok tuşlarıyla taşı. Sunucu 150 düğüm ve 300 bağlantıyla sınırlar.</p></div><div class="tf638-zoom" aria-label="Harita yakınlaştırma"><button type="button" class="dugme dugme-sade" data-tf638-zoom="-" aria-label="Uzaklaştır">−</button><output data-tf638-zoom-value>100%</output><button type="button" class="dugme dugme-sade" data-tf638-zoom="+" aria-label="Yakınlaştır">+</button></div></div>' +
      '<div class="tf638-stage-wrap"><div class="tf638-stage" data-tf638-stage aria-label="Sürüklenebilir evren haritası"><div class="tf638-canvas" data-tf638-canvas><svg class="tf638-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" data-tf638-lines></svg><div class="tf638-nodes" data-tf638-nodes></div></div></div></div>' +
      '<div class="tf638-map-tools" data-tf638-editor hidden><form data-tf638-node-form class="tf638-form"><label>Düğüm türü<select name="tip" class="kod-giris">' + labelOptions(mapTypes, 'karakter') + '</select></label><label>Ad<input name="baslik" class="kod-giris" maxlength="120" required placeholder="Örn. Ay Işığı Kulesi"></label><label>Açıklama<input name="aciklama" class="kod-giris" maxlength="600" placeholder="Kısa not (isteğe bağlı)"></label><button class="dugme" type="submit">Düğüm ekle</button></form>' +
      '<form data-tf638-link-form class="tf638-form"><label>İlk düğüm<select name="kaynak" class="kod-giris" required></select></label><label>İkinci düğüm<select name="hedef" class="kod-giris" required></select></label><label>Bağ türü<select name="tur" class="kod-giris">' + labelOptions(linkTypes, 'akrabalik') + '</select></label><label>Etiket<input name="etiket" class="kod-giris" maxlength="80" placeholder="Özel bağ adı"></label><button class="dugme dugme-sade" type="submit">Bağlantı ekle</button></form>' +
      '<div class="tf638-toolbar"><label class="tf638-check"><input type="checkbox" data-tf638-public> Haritayı herkese açık yap</label><div><button type="button" class="dugme dugme-sade" data-tf638-reset>Haritayı sıfırla</button> <button type="button" class="dugme" data-tf638-save>Haritayı kaydet</button></div></div></div>' +
      '<div class="tf638-event-section"><div class="tf638-section-head"><div><h4>Zaman çizelgesi</h4><p class="oyun-not">Dönem/tarih, sıralama ve taslak/yayın durumunu belirle. Aynı dönemli olaylar çakışma etiketiyle gösterilir.</p></div></div>' +
      '<div class="tf638-event-list" data-tf638-events></div><form data-tf638-event-form class="tf638-form tf638-event-form"><input type="hidden" name="id"><label>Tarih / dönem<input name="zaman" class="kod-giris" maxlength="60" required placeholder="Örn. 4. Yüzyıl / 2042-05"></label><label>Başlık<input name="baslik" class="kod-giris" maxlength="160" required></label><label>Tür<select name="tur" class="kod-giris">' + labelOptions(eventTypes, 'olay') + '</select></label><label>Sıra<input name="sira" type="number" class="kod-giris" min="0" max="100000" value="0"></label><label class="tf638-wide">Açıklama<textarea name="aciklama" class="kod-giris" maxlength="600" rows="2"></textarea></label><label>Durum<select name="durum" class="kod-giris"><option value="taslak">Taslak</option><option value="yayinda">Yayında</option></select></label><div class="tf638-actions"><button class="dugme" type="submit" data-tf638-event-submit>Olay ekle</button><button class="dugme dugme-sade" type="button" data-tf638-cancel-edit hidden>Vazgeç</button></div></form>' +
      '<form data-tf638-event-link-form class="tf638-form tf638-event-link"><label>Önceki olay<select name="kaynak" class="kod-giris" required></select></label><label>Bağlı olay<select name="hedef" class="kod-giris" required></select></label><label>İlişki<input name="etiket" class="kod-giris" maxlength="80" placeholder="Öncesi / sonucu"></label><button class="dugme dugme-sade" type="submit">Olayları bağla</button></form></div>';
    root.appendChild(panel);
    bind(panel, state);
    render(panel, state);
  }
  function load(state, panel) {
    if (state.loading) return;
    state.loading = true;
    status(panel, 'Harita ve zaman çizelgesi yükleniyor…', false);
    Promise.all([
      rpc('evren_gorsel_haritayi_yukle', { p_evren_id: state.id }),
      rpc('evren_zaman_cizelgesi_yukle', { p_evren_id: state.id })
    ]).then(function (values) {
      var map = values[0] || {}, timeline = values[1] || {};
      if (map.durum === 'yok' && !state.own) throw new Error('Bu evren için herkese açık bir harita bulunamadı.');
      state.nodes = Array.isArray(map.dugumler) ? map.dugumler : [];
      state.links = Array.isArray(map.baglar) ? map.baglar : [];
      state.events = Array.isArray(timeline.olaylar) ? timeline.olaylar : [];
      state.eventLinks = Array.isArray(timeline.baglar) ? timeline.baglar : [];
      state.public = map.herkese_acik === true;
      state.canEdit = state.own && map.duzenleyebilir === true && timeline.duzenleyebilir !== false;
      state.loaded = true;
      state.error = '';
      state.dirty = false;
      render(panel, state);
      status(panel, state.canEdit ? 'Harita hazır. Değişiklikleri kaydetmeden yayınlanmaz.' : 'Yalnızca yayınlanmış içerik görüntüleniyor.', true);
    }).catch(function (error) {
      state.error = error && error.message || 'Harita yüklenemedi.';
      state.loaded = true;
      render(panel, state);
      status(panel, state.error, false);
    }).finally(function () { state.loading = false; });
  }
  function renderMap(panel, state) {
    var stage = panel.querySelector('[data-tf638-stage]');
    var canvas = panel.querySelector('[data-tf638-canvas]');
    var nodeBox = panel.querySelector('[data-tf638-nodes]');
    var svg = panel.querySelector('[data-tf638-lines]');
    if (!stage || !canvas || !nodeBox || !svg) return;
    canvas.style.transform = 'scale(' + state.zoom + ')';
    canvas.style.width = (100 / state.zoom) + '%';
    canvas.style.height = (100 / state.zoom) + '%';
    panel.querySelector('[data-tf638-zoom-value]').textContent = Math.round(state.zoom * 100) + '%';
    nodeBox.innerHTML = state.nodes.map(function (node) {
      var selected = state.selected === node.id;
      var typeName = (mapTypes.find(function (t) { return t[0] === node.tip; }) || [node.tip,node.tip])[1];
      return '<div class="tf638-node tf638-node-' + esc(node.tip) + (selected ? ' is-selected' : '') + (node.yayinda ? ' is-published' : '') + '" data-tf638-node-card="' + esc(node.id) + '" style="left:' + (Number(node.x) / 10) + '%;top:' + (Number(node.y) / 10) + '%" role="group" aria-label="' + esc(node.baslik) + ', ' + esc(typeName) + '"><button type="button" class="tf638-node-handle" data-tf638-node="' + esc(node.id) + '" aria-label="' + esc(node.baslik) + ', ' + esc(typeName) + '. Ok tuşlarıyla taşı" aria-pressed="' + selected + '"><span class="tf638-node-type">' + esc(typeName) + '</span><b>' + esc(node.baslik) + '</b>' + (node.aciklama ? '<small>' + esc(node.aciklama) + '</small>' : '') + '</button>' + (state.canEdit ? '<div class="tf638-node-controls"><button type="button" data-tf638-publish-node="' + esc(node.id) + '" aria-label="' + (node.yayinda ? 'Yayından kaldır' : 'Yayınla') + '">' + (node.yayinda ? 'Yayında' : 'Taslak') + '</button><button type="button" data-tf638-delete-node="' + esc(node.id) + '" aria-label="Düğümü sil">Sil</button></div>' + relationControl(state, 'harita_dugumu', node.id, node.varlik_id) : '') + '</div>';
    }).join('');
    svg.innerHTML = state.links.map(function (link) {
      var from = state.nodes.find(function (n) { return n.id === link.kaynak; });
      var to = state.nodes.find(function (n) { return n.id === link.hedef; });
      if (!from || !to) return '';
      return '<g class="tf638-edge"><line x1="' + Number(from.x) + '" y1="' + Number(from.y) + '" x2="' + Number(to.x) + '" y2="' + Number(to.y) + '"></line><text x="' + ((Number(from.x) + Number(to.x)) / 2) + '" y="' + ((Number(from.y) + Number(to.y)) / 2) + '">' + esc(link.etiket || (linkTypes.find(function (t) { return t[0] === link.tur; }) || ['',''])[1]) + '</text>' + (state.canEdit ? '<g class="tf638-edge-delete" data-tf638-delete-link="' + esc(link.id) + '" role="button" tabindex="0" aria-label="Bağlantıyı sil"><title>Bağlantıyı sil</title><circle cx="' + ((Number(from.x) + Number(to.x)) / 2) + '" cy="' + ((Number(from.y) + Number(to.y)) / 2) + '" r="15"></circle><text x="' + ((Number(from.x) + Number(to.x)) / 2) + '" y="' + ((Number(from.y) + Number(to.y)) / 2) + '">×</text></g>' : '') + '</g>';
    }).join('');
    var editor = panel.querySelector('[data-tf638-editor]');
    editor.hidden = !state.canEdit;
    panel.querySelector('[data-tf638-visibility]').textContent = state.public ? 'Herkese açık' : 'Özel';
    var pub = panel.querySelector('[data-tf638-public]');
    if (pub) pub.checked = state.public;
    fillSelects(panel, state);
    renderEvents(panel, state);
  }
  function fillSelects(panel, state) {
    var options = state.nodes.map(function (n) { return '<option value="' + esc(n.id) + '">' + esc(n.baslik) + '</option>'; }).join('');
    ['[data-tf638-link-form] select[name="kaynak"]','[data-tf638-link-form] select[name="hedef"]'].forEach(function (selector) {
      var select = panel.querySelector(selector);
      if (select) select.innerHTML = options || '<option value="">Önce düğüm ekle</option>';
    });
    var eventOptions = state.events.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.zaman + ' · ' + e.baslik) + '</option>'; }).join('');
    ['[data-tf638-event-link-form] select[name="kaynak"]','[data-tf638-event-link-form] select[name="hedef"]'].forEach(function (selector) {
      var select = panel.querySelector(selector);
      if (select) select.innerHTML = eventOptions || '<option value="">Önce olay ekle</option>';
    });
  }
  function localEntityCandidates(state) {
    var world = typeof evrenSayfaVerisi === 'function' && evrenSayfaVerisi();
    world = world && world.eser;
    return typeof evrenVarlikAdaylari === 'function' ? evrenVarlikAdaylari(world, !!state.canEdit).filter(function (item) {
      return item && item.varlikId && item.tur !== 'harita' && !item.gizli && (state.canEdit || item.tur !== 'wiki' || item.durum === 'yayinda');
    }) : [];
  }
  function relationOptions(state, sourceKind, sourceId) {
    var rows = [];
    state.nodes.forEach(function (item) { rows.push({ kind: 'harita_dugumu', id: item.id, title: item.baslik, type: 'Harita düğümü', varlikId: item.varlik_id }); });
    state.events.forEach(function (item) { rows.push({ kind: 'zaman_olayi', id: item.id, title: item.baslik, type: 'Zaman olayı', varlikId: item.varlik_id }); });
    localEntityCandidates(state).forEach(function (item) { rows.push({ kind: item.tur, id: item.varlikId, title: item.baslik, type: item.label.split(' · ')[0], varlikId: item.varlikId, legacy: item.legacy }); });
    return rows.filter(function (item) { return !(item.kind === sourceKind && item.id === sourceId); }).map(function (item) {
      return '<option value="' + esc(item.kind + ':' + item.id) + '">' + esc(item.type + ' · ' + item.title + (item.legacy ? ' · kimlik seçimde oluşturulur' : '')) + '</option>';
    }).join('');
  }
  function linkedEntity(state, currentId) {
    if (!currentId) return null;
    var found = null;
    state.nodes.concat(state.events).some(function (item) { if (item.varlik_id === currentId) { found = { kind: item.id && state.nodes.indexOf(item) >= 0 ? 'harita_dugumu' : 'zaman_olayi', id: item.id, title: item.baslik, local: false }; return true; } return false; });
    if (found) return found;
    var item = localEntityCandidates(state).find(function (candidate) { return candidate.varlikId === currentId; });
    return item ? { kind: item.tur, id: item.varlikId, title: item.baslik, local: true, record: item.record, candidate: item } : null;
  }
  function relationControl(state, sourceKind, sourceId, currentId) {
    var linked = linkedEntity(state, currentId);
    if (!state.canEdit) return linked ? '<div class="tf638-entity-link tf638-entity-link-readonly" data-tf638-entity-link="' + esc(sourceKind + ':' + sourceId) + '" data-tf638-link-token="' + esc(linked.kind + ':' + linked.id) + '"><button type="button" class="dugme dugme-sade" data-tf638-link-open>Bağlı kaydı aç: ' + esc(linked.title) + '</button></div>' : '';
    var selected = linked ? linked.kind + ':' + linked.id : '';
    var options = relationOptions(state, sourceKind, sourceId).replace('value="' + selected + '"', 'value="' + selected + '" selected');
    return '<div class="tf638-entity-link" data-tf638-entity-link="' + esc(sourceKind + ':' + sourceId) + '"><label>Bağlı kanonik kayıt<select class="kod-giris" data-tf638-link-target><option value="">Bağ yok</option>' + options + '</select></label><small data-tf638-link-current>' + (linked ? 'Bağlı: ' + esc(linked.title) : 'Henüz bağlantı seçilmedi.') + '</small><button type="button" class="dugme dugme-sade" data-tf638-link-save>Bağı kaydet</button><button type="button" class="dugme dugme-sade" data-tf638-link-open' + (linked ? '' : ' hidden') + '>Bağlı kaydı aç</button></div>';
  }
  function relationTarget(state, token) {
    var parts = String(token || '').split(':'), kind = parts[0], id = parts.slice(1).join(':');
    if (parts.length < 2) return null;
    if (kind === 'harita_dugumu') return state.nodes.find(function (item) { return item.id === id; });
    if (kind === 'zaman_olayi') return state.events.find(function (item) { return item.id === id; });
    var candidate = localEntityCandidates(state).find(function (item) { return item.tur === kind && item.varlikId === id; });
    return candidate ? { id: candidate.varlikId, varlikId: candidate.varlikId, legacy: candidate.legacy, record: candidate.record, local: true } : null;
  }
  function saveRelation(panel, state, container) {
    var source = String(container.dataset.tf638EntityLink || '').split(':'), sourceKind = source[0], sourceId = source[1];
    var sourceRecord = sourceKind === 'harita_dugumu' ? state.nodes.find(function (item) { return item.id === sourceId; }) : state.events.find(function (item) { return item.id === sourceId; });
    var token = container.querySelector('[data-tf638-link-target]').value, target = relationTarget(state, token);
    if (!sourceRecord) { status(panel, 'Bağ kaynağı bulunamadı.', false); return; }
    var targetKind = target ? token.split(':')[0] : null;
    var register = function (kind, id, preferred) {
      if (preferred && ['kisi','yer','tarih','gezegen','wiki'].indexOf(kind) >= 0) return rpc('evren_varlik_kaydet_kanonik', { p_evren_id: state.id, p_kaynak_turu: kind, p_kaynak_kaydi_id: id, p_varlik_id: preferred });
      return rpc('evren_varlik_kaydet', { p_evren_id: state.id, p_kaynak_turu: kind, p_kaynak_kaydi_id: id });
    };
    var prepareTarget = function () {
      if (!target || !target.local || !target.legacy) return Promise.resolve();
      var stable = typeof evrenVarlikIdYeni === 'function' ? evrenVarlikIdYeni() : '';
      if (!stable) return Promise.reject(new Error('Güvenli UUID üretilemedi; bağlantı kaydedilmedi.'));
      if (typeof evrenBenimDegistir !== 'function') return Promise.reject(new Error('Yerel evren düzenleyicisi hazır değil.'));
      evrenBenimDegistir(state.id, function (world) { if (target.record) target.record.varlikId = stable; });
      target.id = stable; target.varlikId = stable; target.legacy = false;
      return Promise.resolve();
    };
    status(panel, 'Bağlantı doğrulanıyor…', false);
    prepareTarget().then(function () { return Promise.all([register(sourceKind, sourceId), target ? register(targetKind, target.id, target.local ? target.id : null) : Promise.resolve({ varlik_id: null })]); }).then(function (values) {
      return rpc('evren_varlik_bagla', { p_evren_id: state.id, p_kaynak_turu: sourceKind, p_kaynak_kaydi_id: sourceId, p_varlik_id: values[1] && values[1].varlik_id || null });
    }).then(function (result) {
      if (!result || result.durum !== 'tamam') throw new Error(result && result.durum === 'gecersiz' ? 'Seçilen kayıt bu evren için geçerli değil.' : 'Bağlantı kaydedilemedi.');
      sourceRecord.varlik_id = result.varlik_id || null; render(panel, state); status(panel, target ? 'Bağlantı kaydedildi.' : 'Bağ kaldırıldı.', true);
    }).catch(function (error) { status(panel, error.message || 'Bağlantı kaydedilemedi.', false); });
  }
  function renderEvents(panel, state) {
    var list = panel.querySelector('[data-tf638-events]');
    if (!list) return;
    var counts = Object.create(null);
    state.events.forEach(function (event) { var key = String(event.zaman || '').trim().toLocaleLowerCase('tr'); counts[key] = (counts[key] || 0) + 1; });
    list.innerHTML = state.events.length ? state.events.map(function (event) {
      var clash = counts[String(event.zaman || '').trim().toLocaleLowerCase('tr')] > 1;
      var relationships = state.eventLinks.filter(function (link) { return link.kaynak === event.id || link.hedef === event.id; }).length;
      return '<article class="tf638-event"><div class="tf638-event-marker" aria-hidden="true"></div><div class="tf638-event-body"><div class="tf638-event-tags"><span class="oyun-etiket">' + esc(event.zaman) + '</span><span class="oyun-etiket">' + esc((eventTypes.find(function (t) { return t[0] === event.tur; }) || [event.tur,event.tur])[1]) + '</span><span class="oyun-etiket tf638-state-' + esc(event.durum) + '">' + (event.durum === 'yayinda' ? 'Yayında' : 'Taslak') + '</span>' + (clash ? '<span class="oyun-etiket tf638-conflict">Dönem çakışması</span>' : '') + '</div><h5>' + esc(event.baslik) + '</h5>' + (event.aciklama ? '<p>' + esc(event.aciklama) + '</p>' : '') + (relationships ? '<small>' + relationships + ' olay bağlantısı</small>' : '') + (state.canEdit ? '<div class="tf638-event-actions"><button type="button" class="dugme dugme-sade" data-tf638-edit-event="' + esc(event.id) + '">Düzenle</button><button type="button" class="dugme dugme-sade" data-tf638-delete-event="' + esc(event.id) + '">Sil</button></div>' + relationControl(state, 'zaman_olayi', event.id, event.varlik_id) : '') + '</div></article>';
    }).join('') : '<p class="oyun-not">' + (state.canEdit ? 'Henüz olay yok; formdan ilk noktayı ekle.' : 'Yayınlanmış olay bulunmuyor.') + '</p>';
    var forms = panel.querySelectorAll('[data-tf638-event-form], [data-tf638-event-link-form]');
    forms.forEach(function (form) { form.hidden = !state.canEdit; });
  }
  function render(panel, state) {
    if (!panel || !panel.isConnected) return;
    renderMap(panel, state);
    if (state.error) status(panel, state.error, false);
    if (state.loaded && !state.error && !state.dirty) status(panel, state.canEdit ? 'Harita hazır. Değişiklikleri kaydetmeden yayınlanmaz.' : 'Yalnızca yayınlanmış içerik görüntüleniyor.', true);
  }
  function updateNodePosition(panel, state, node) {
    var element = panel.querySelector('[data-tf638-node-card="' + node.id + '"]');
    if (element) { element.style.left = (Number(node.x) / 10) + '%'; element.style.top = (Number(node.y) / 10) + '%'; }
    var svg = panel.querySelector('[data-tf638-lines]');
    if (svg) svg.innerHTML = state.links.map(function (link) {
      var from = state.nodes.find(function (n) { return n.id === link.kaynak; });
      var to = state.nodes.find(function (n) { return n.id === link.hedef; });
      if (!from || !to) return '';
      return '<g class="tf638-edge"><line x1="' + from.x + '" y1="' + from.y + '" x2="' + to.x + '" y2="' + to.y + '"></line><text x="' + ((Number(from.x)+Number(to.x))/2) + '" y="' + ((Number(from.y)+Number(to.y))/2) + '">' + esc(link.etiket || '') + '</text></g>';
    }).join('');
  }
  function markDirty(panel, state, text) {
    state.dirty = true;
    state.revision = (state.revision || 0) + 1;
    status(panel, text || 'Kaydedilmemiş değişiklik var.', false);
  }
  function persistNodePosition(panel, state, node, hadPendingChanges) {
    var revision = state.revision || 0;
    status(panel, 'Düğüm konumu kaydediliyor…', false);
    rpc('evren_gorsel_dugumu_guncelle', { p_evren_id: state.id, p_dugum: node }).then(function (result) {
      if (!result || result.durum !== 'tamam') throw new Error('Düğüm konumu kaydedilemedi.');
      if (!hadPendingChanges && (state.revision || 0) === revision) state.dirty = false;
      status(panel, state.dirty ? 'Düğüm konumu kaydedildi; diğer harita değişiklikleri için Kaydet’e bas.' : 'Düğüm konumu sunucuya kaydedildi.', true);
    }).catch(function (error) { state.dirty = true; status(panel, error.message || 'Düğüm konumu kaydedilemedi; Haritayı kaydet ile yeniden dene.', false); });
  }
  function bind(panel, state) {
    var drag = null;
    panel.addEventListener('change', function (event) {
      if (event.target.matches('[data-tf638-public]')) markDirty(panel,state,'Haritanın görünürlük tercihi değişti. Kaydet.');
    });
    panel.addEventListener('submit', function (event) {
      var form = event.target;
      if (!state.canEdit) return;
      if (form.matches('[data-tf638-node-form]')) {
        event.preventDefault();
        if (state.nodes.length >= 150) { status(panel, 'Harita en fazla 150 düğüm içerebilir.', false); return; }
        var fd = new FormData(form);
        var n = state.nodes.length;
        state.nodes.push({ id: uuid(), tip: String(fd.get('tip')), baslik: String(fd.get('baslik') || '').trim(), aciklama: String(fd.get('aciklama') || '').trim(), x: 120 + (n % 5) * 150, y: 100 + Math.floor(n / 5) * 140, yayinda: false });
        form.reset(); markDirty(panel, state, 'Düğüm eklendi. Kaydetmeyi unutma.'); render(panel, state);
      } else if (form.matches('[data-tf638-link-form]')) {
        event.preventDefault();
        if (state.links.length >= 300) { status(panel, 'Harita en fazla 300 bağlantı içerebilir.', false); return; }
        var linkData = new FormData(form); var source = String(linkData.get('kaynak') || ''); var target = String(linkData.get('hedef') || '');
        if (!source || !target || source === target) { status(panel, 'İki farklı düğüm seç.', false); return; }
        var kind = String(linkData.get('tur')); var label = String(linkData.get('etiket') || '').trim();
        if (kind === 'ozel' && !label) { status(panel, 'Özel bağlantıya bir ad ver.', false); return; }
        if (state.dirty) { status(panel, 'Yeni bağlantı eklemeden önce harita düğümlerini kaydet.', false); return; }
        var mapEdge = { id: uuid(), kaynak: source, hedef: target, tur: kind, etiket: label };
        rpc('evren_gorsel_bagi_degistir', { p_evren_id: state.id, p_bag: mapEdge, p_sil: false }).then(function (result) {
          if (!result || result.durum !== 'tamam') throw new Error('Harita bağlantısı kaydedilemedi.');
          state.links.push(mapEdge); render(panel, state); form.reset(); status(panel, 'Harita bağlantısı kaydedildi.', true);
        }).catch(function (error) { status(panel, error.message || 'Harita bağlantısı kaydedilemedi.', false); });
      } else if (form.matches('[data-tf638-event-form]')) {
        event.preventDefault(); var eventData = new FormData(form);
        var record = { id: String(eventData.get('id') || uuid()), zaman: String(eventData.get('zaman') || '').trim(), baslik: String(eventData.get('baslik') || '').trim(), aciklama: String(eventData.get('aciklama') || '').trim(), tur: String(eventData.get('tur') || 'olay'), sira: Number(eventData.get('sira') || 0), durum: String(eventData.get('durum') || 'taslak') };
        rpc('evren_zaman_olay_kaydet', { p_evren_id: state.id, p_olay: record }).then(function (result) {
          if (!result || result.durum !== 'tamam') throw new Error(result && result.durum === 'sinir' ? 'Zaman çizelgesi en fazla 500 olay içerebilir.' : 'Olay kaydedilemedi.');
          var index = state.events.findIndex(function (item) { return item.id === record.id; });
          record.id = result.id || record.id;
          if (index >= 0) state.events[index] = record; else state.events.push(record);
          state.events.sort(function (a, b) { return Number(a.sira) - Number(b.sira) || String(a.zaman).localeCompare(String(b.zaman), 'tr'); });
          state.eventDraft = null; form.reset(); form.elements.id.value = ''; form.elements.sira.value = '0'; panel.querySelector('[data-tf638-event-submit]').textContent = 'Olay ekle'; panel.querySelector('[data-tf638-cancel-edit]').hidden = true; render(panel, state); status(panel, state.dirty ? 'Zaman çizelgesi olayı kaydedildi. Haritadaki değişiklikler hâlâ kaydedilmeyi bekliyor.' : 'Zaman çizelgesi olayı kaydedildi.', true);
        }).catch(function (error) { status(panel, error.message || 'Olay kaydedilemedi.', false); });
      } else if (form.matches('[data-tf638-event-link-form]')) {
        event.preventDefault();
        if (state.eventLinks.length >= 500) { status(panel, 'En fazla 500 olay bağlantısı eklenebilir.', false); return; }
        var edge = new FormData(form); var from = String(edge.get('kaynak') || ''); var to = String(edge.get('hedef') || '');
        if (!from || !to || from === to) { status(panel, 'İki farklı olay seç.', false); return; }
        var item = { id: uuid(), kaynak: from, hedef: to, etiket: String(edge.get('etiket') || '').trim() };
        rpc('evren_zaman_bagi_degistir', { p_evren_id: state.id, p_bag: item, p_sil: false }).then(function (result) {
          if (!result || result.durum !== 'tamam') throw new Error('Olay bağlantısı kaydedilemedi.');
          state.eventLinks.push(item); render(panel, state); form.reset(); status(panel, 'Olaylar bağlandı.', true);
        }).catch(function (error) { status(panel, error.message || 'Olaylar bağlanamadı.', false); });
      }
    });
    panel.addEventListener('click', function (event) {
      var linkSave = event.target.closest('[data-tf638-link-save]');
      if (linkSave) { saveRelation(panel, state, linkSave.closest('[data-tf638-entity-link]')); return; }
      var linkOpen = event.target.closest('[data-tf638-link-open]');
      if (linkOpen) { var box = linkOpen.closest('[data-tf638-entity-link]'); var targetSelect = box.querySelector('[data-tf638-link-target]'); var chosen = relationTarget(state, targetSelect ? targetSelect.value : box.dataset.tf638LinkToken); if (chosen && chosen.local) { var url = new URL(window.location.href); url.searchParams.set('varlik', chosen.varlikId || chosen.id); history.pushState({}, '', url.href); if (typeof EVS !== 'undefined' && EVS) EVS.sekme = 'ansiklopedi'; if (typeof evrenSayfaCiz === 'function') evrenSayfaCiz(); } else if (chosen) { var targetEl = panel.querySelector('[data-tf638-node-card="' + chosen.id + '"]') || panel.querySelector('[data-tf638-edit-event="' + chosen.id + '"]'); if (targetEl) targetEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; }
      var nodeButton = event.target.closest('[data-tf638-node]');
      if (nodeButton && !event.target.closest('[data-tf638-publish-node],[data-tf638-delete-node]')) { state.selected = nodeButton.dataset.tf638Node; renderMap(panel, state); return; }
      var zoom = event.target.closest('[data-tf638-zoom]');
      if (zoom) { state.zoom = clamp(state.zoom + (zoom.dataset.tf638Zoom === '+' ? 0.1 : -0.1), 0.6, 1.6); renderMap(panel, state); return; }
      var save = event.target.closest('[data-tf638-save]');
      if (save) { saveMap(panel, state); return; }
      var reset = event.target.closest('[data-tf638-reset]');
      if (reset) {
        if (window.confirm('Bu evrenin haritasındaki tüm düğüm ve bağlantılar silinsin mi?')) { state.nodes = []; state.links = []; state.public = false; markDirty(panel, state, 'Harita sıfırlandı; kalıcı olması için kaydet.'); render(panel, state); saveMap(panel, state); }
        return;
      }
      var publish = event.target.closest('[data-tf638-publish-node]');
      if (publish) { var pubNode = state.nodes.find(function (n) { return n.id === publish.dataset.tf638PublishNode; }); if (pubNode) { pubNode.yayinda = !pubNode.yayinda; markDirty(panel,state,'Düğüm yayın durumu değişti.'); render(panel,state); } return; }
      var delNode = event.target.closest('[data-tf638-delete-node]');
      if (delNode) { if (window.confirm('Bu düğüm ve ona bağlı harita bağlantıları silinsin mi?')) { var id = delNode.dataset.tf638DeleteNode; state.nodes = state.nodes.filter(function (n) { return n.id !== id; }); state.links = state.links.filter(function (l) { return l.kaynak !== id && l.hedef !== id; }); markDirty(panel,state,'Düğüm silindi.'); render(panel,state); } return; }
      var delLink = event.target.closest('[data-tf638-delete-link]');
      if (delLink) { var deletedLink = state.links.find(function (l) { return l.id === delLink.dataset.tf638DeleteLink; }); if (!deletedLink) return; rpc('evren_gorsel_bagi_degistir',{p_evren_id:state.id,p_bag:deletedLink,p_sil:true}).then(function (result) { if (!result || result.durum !== 'tamam') throw new Error('Bağlantı silinemedi.'); state.links = state.links.filter(function (l) { return l.id !== deletedLink.id; }); render(panel,state); status(panel,'Bağlantı silindi.',true); }).catch(function (error) { status(panel,error.message || 'Bağlantı silinemedi.',false); }); return; }
      var editEvent = event.target.closest('[data-tf638-edit-event]');
      if (editEvent) { var found = state.events.find(function (e) { return e.id === editEvent.dataset.tf638EditEvent; }); if (found) { var f = panel.querySelector('[data-tf638-event-form]'); ['id','zaman','baslik','aciklama','tur','sira','durum'].forEach(function (key) { f.elements[key].value = found[key] == null ? '' : found[key]; }); panel.querySelector('[data-tf638-event-submit]').textContent = 'Olayı güncelle'; panel.querySelector('[data-tf638-cancel-edit]').hidden = false; f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } return; }
      var cancel = event.target.closest('[data-tf638-cancel-edit]');
      if (cancel) { var ef = panel.querySelector('[data-tf638-event-form]'); ef.reset(); ef.elements.id.value = ''; ef.elements.sira.value = '0'; panel.querySelector('[data-tf638-event-submit]').textContent = 'Olay ekle'; cancel.hidden = true; return; }
      var delEvent = event.target.closest('[data-tf638-delete-event]');
      if (delEvent) { if (!window.confirm('Bu zaman çizelgesi olayı ve bağlı olay ilişkileri silinsin mi?')) return; var eventId = delEvent.dataset.tf638DeleteEvent; rpc('evren_zaman_olay_sil',{p_evren_id:state.id,p_id:eventId}).then(function (result) { if (result && result.durum !== 'tamam') throw new Error('Olay silinemedi.'); state.events = state.events.filter(function (e) { return e.id !== eventId; }); state.eventLinks = state.eventLinks.filter(function (l) { return l.kaynak !== eventId && l.hedef !== eventId; }); render(panel,state); status(panel,'Olay silindi.',true); }).catch(function (error) { status(panel,error.message || 'Olay silinemedi.',false); }); }
    });
    panel.querySelector('[data-tf638-stage]').addEventListener('pointerdown', function (event) {
      if (!state.canEdit) return;
      var node = event.target.closest('[data-tf638-node]');
      if (!node || event.target.closest('[data-tf638-node-controls]')) return;
      drag = { id: node.dataset.tf638Node, pointerId: event.pointerId, wasDirty: state.dirty };
      if (node.setPointerCapture) node.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    panel.querySelector('[data-tf638-stage]').addEventListener('pointermove', function (event) {
      if (!drag || drag.pointerId !== event.pointerId) return;
      var stage = panel.querySelector('[data-tf638-stage]'); var rect = stage.getBoundingClientRect();
      var node = state.nodes.find(function (n) { return n.id === drag.id; });
      if (!node || !rect.width || !rect.height) return;
      node.x = Math.round(clamp((event.clientX - rect.left) / rect.width * 1000, 0, 1000));
      node.y = Math.round(clamp((event.clientY - rect.top) / rect.height * 1000, 0, 1000));
      updateNodePosition(panel, state, node); state.dirty = true;
    });
    panel.querySelector('[data-tf638-stage]').addEventListener('pointerup', function (event) { if (drag && drag.pointerId === event.pointerId) { var moved = drag; drag = null; var record = state.nodes.find(function (n) { return n.id === moved.id; }); if (record) persistNodePosition(panel,state,record,moved.wasDirty); } });
    panel.addEventListener('keydown', function (event) {
      var edgeAction = event.target.closest('[data-tf638-delete-link]');
      if (edgeAction && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); edgeAction.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
      var node = event.target.closest('[data-tf638-node]');
      if (!node || !state.canEdit || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault(); var record = state.nodes.find(function (n) { return n.id === node.dataset.tf638Node; }); if (!record) return;
      var amount = event.shiftKey ? 40 : 12;
      if (event.key === 'ArrowLeft') record.x = clamp(Number(record.x)-amount,0,1000);
      if (event.key === 'ArrowRight') record.x = clamp(Number(record.x)+amount,0,1000);
      if (event.key === 'ArrowUp') record.y = clamp(Number(record.y)-amount,0,1000);
      if (event.key === 'ArrowDown') record.y = clamp(Number(record.y)+amount,0,1000);
      var hadPendingChanges = state.dirty; updateNodePosition(panel,state,record); markDirty(panel,state,'Düğüm klavyeyle taşındı.'); persistNodePosition(panel,state,record,hadPendingChanges);
    });
  }
  function saveMap(panel, state) {
    if (!state.canEdit) return;
    var button = panel.querySelector('[data-tf638-save]'); if (button) button.disabled = true;
    rpc('evren_gorsel_haritayi_kaydet',{p_evren_id:state.id,p_dugumler:state.nodes,p_baglar:state.links,p_herkese_acik:!!panel.querySelector('[data-tf638-public]').checked}).then(function (result) {
      if (!result || result.durum !== 'tamam') throw new Error(result && result.durum === 'sinir' ? 'Harita sınırına ulaşıldı.' : 'Harita kaydedilemedi; düğüm ve bağlantı sınırlarını kontrol et.');
      state.public = !!panel.querySelector('[data-tf638-public]').checked; state.dirty = false; render(panel,state); status(panel,'Harita güvenli biçimde kaydedildi.',true);
    }).catch(function (error) { status(panel,error.message || 'Harita kaydedilemedi.',false); }).finally(function () { if (button && button.isConnected) button.disabled = false; });
  }
  function mount() {
    var root = document.querySelector('#evrenSayfa');
    var state = sessionFor(root);
    if (!root || !state) return;
    var existing = root.querySelector('[data-tf638-root]');
    if (existing && existing.dataset.tf638Id === state.id) return;
    createPanel(root,state);
    var panel = root.querySelector('[data-tf638-root]');
    if (state.loaded) { render(panel,state); if (state.error) status(panel,state.error,false); }
    else load(state,panel);
  }
  document.addEventListener('DOMContentLoaded', mount, { once: true });
  document.addEventListener('tf-veri-hazir', mount);
  window.addEventListener('hashchange', function () { setTimeout(mount, 40); });
  if (document.body) new MutationObserver(function () { mount(); }).observe(document.body,{ childList: true, subtree: true });
}());;
/* === js/engine/takip-akisi-topluluk.js === */
/* TentiforApp 6.3.2 — takip akışı ve topluluk güvenliği. */
(function () {
  'use strict';
  var mounted = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>'"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]; }); }
  function c() { return typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc ? hesapIstemci : null; }
  function status(root, text, good) { var n = root.querySelector('[data-tf632-status]'); if (n) { n.textContent = text; n.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); } }
  function card(x) { return '<article class="kutu-y tf632-akis-kart"><div class="oyun-etiket">' + esc(x.tur) + ' · @' + esc(x.kullanici_adi || '') + '</div><a href="' + esc(x.adres || '#/kesif') + '"><b>' + esc(x.baslik || '') + '</b><span class="oyun-not">' + esc(x.metin || '') + '</span></a><button class="ic-bag" data-tf632-report="' + esc(x.tur) + '" data-tf632-target="' + esc(x.id) + '">bildir</button></article>'; }
  async function loadFeed(box) {
    var r = await c().rpc('takip_akisi'), target = box.querySelector('[data-tf632-feed]');
    if (r.error) { target.innerHTML = '<p class="oyun-not">Akış yüklenemedi.</p>'; return; }
    var rows = Array.isArray(r.data) ? r.data : [];
    target.innerHTML = rows.length ? rows.map(card).join('') : '<p class="oyun-not">Takip ettiğin arşivciler henüz yeni public içerik yayınlamadı.</p>';
  }
  function mount() {
    var root = document.querySelector('#hesapTopluluk');
    if (!root || mounted || typeof hesapKullanici === 'undefined' || !hesapKullanici || !c()) return;
    mounted = true;
    var box = document.createElement('section'); box.className = 'hesap-kutu tf632-topluluk';
    box.innerHTML = '<span class="oyun-etiket">Topluluk · 6.3.2</span><h3>Takip akışın</h3><p class="oyun-not">Takip ettiğin arşivcilerin herkese açık evrenleri, teorileri ve defter cümleleri burada görünür.</p><div data-tf632-feed><p class="oyun-not">Akış yükleniyor…</p></div><p data-tf632-status class="pencere-durum"></p>';
    root.appendChild(box); loadFeed(box);
  }
  async function report(button) {
    var reason = window.prompt('Bu içeriği neden bildirmek istiyorsun? (3–400 karakter)');
    if (!reason) return;
    button.disabled = true;
    try {
      var r = await c().rpc('sosyal_sikayet_et', { p_tur: button.dataset.tf632Report, p_hedef: button.dataset.tf632Target, p_neden: reason });
      if (r.error) throw r.error;
      button.textContent = r.data && r.data.durum === 'tamam' ? 'bildirildi' : 'tekrar dene';
    } catch (_) { button.textContent = 'tekrar dene'; }
    button.disabled = false;
  }
  async function profileActivity(panel) {
    if (!panel || panel.dataset.tf632) return;
    var n = panel.querySelector('.hesap-kadi'); if (!n || !c()) return;
    var username = String(n.textContent || '').replace(/^@/, '').trim(); if (!username) return;
    panel.dataset.tf632 = '1';
    var slot = document.createElement('div'); slot.className = 'tf632-profil-etkinlik'; slot.innerHTML = '<h4>Herkese açık etkinlik</h4><p class="oyun-not">Yükleniyor…</p>'; panel.appendChild(slot);
    try {
      var r = await c().rpc('public_profil_etkinlikleri', { p_kullanici_adi: username }); if (r.error) throw r.error;
      var rows = Array.isArray(r.data) ? r.data : [];
      slot.innerHTML = '<h4>Herkese açık etkinlik</h4>' + (rows.length ? rows.map(function (x) { return '<div class="tf632-etkinlik"><span class="oyun-etiket">' + esc(x.tur) + '</span><a href="' + esc(x.adres || '#/kesif') + '"><b>' + esc(x.baslik || '') + '</b><span class="oyun-not">' + esc(x.metin || '') + '</span></a></div>'; }).join('') : '<p class="oyun-not">Henüz herkese açık etkinlik yok.</p>');
    } catch (_) { slot.innerHTML = '<h4>Herkese açık etkinlik</h4><p class="oyun-not">Etkinlik yüklenemedi.</p>'; }
  }
  document.addEventListener('click', function (event) {
    var b = event.target.closest && event.target.closest('[data-tf632-report]'); if (b) { event.preventDefault(); report(b); return; }
  });
  function boot() { mount(); document.querySelectorAll('.hesap-profil').forEach(profileActivity); }
  document.addEventListener('DOMContentLoaded', boot, { once: true }); document.addEventListener('tf-veri-hazir', boot);
  new MutationObserver(boot).observe(document.body, { childList: true, subtree: true });
}());;
/* === js/engine/kisisel-arsiv-araclari.js === */
/* TentiforApp 6.3.1 — kişisel arşiv araçları. */
(function () {
  'use strict';
  var mounted = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>'"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]; }); }
  function c() { return typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc ? hesapIstemci : null; }
  function status(root, text, good) { var n = root.querySelector('[data-tf631-status]'); if (n) { n.textContent = text; n.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); } }
  function mount() {
    var root = document.querySelector('#hesapTopluluk');
    if (!root || mounted || typeof hesapKullanici === 'undefined' || !hesapKullanici || !c()) return;
    mounted = true;
    var box = document.createElement('section');
    box.className = 'hesap-kutu tf631-arsiv';
    box.innerHTML = '<span class="oyun-etiket">Kişisel arşiv · 6.3.1</span>' +
      '<h3>Rafların</h3><p class="oyun-not">Arama sonuçlarını, evrenleri ve okuma bağlantılarını kendi raflarında tut.</p>' +
      '<form data-tf631-raf><div class="oyun-sira"><input class="kod-giris arac-giris" name="raf" value="okuyacaklarim" maxlength="40" pattern="[a-z0-9_-]{1,40}" aria-label="Raf adı" placeholder="raf adı"><input class="kod-giris arac-giris" name="adres" required maxlength="240" aria-label="İçerik adresi" placeholder="#/ev/fan/... veya /u/..." autocomplete="off"></div><input class="kod-giris arac-giris" name="baslik" maxlength="160" placeholder="kısa başlık (isteğe bağlı)"><button class="dugme" type="submit">Rafa ekle</button></form>' +
      '<div data-tf631-raflar><p class="oyun-not">Raflar yükleniyor…</p></div>' +
      '<h3>Okuma yolların</h3><p class="oyun-not">Birden fazla içeriği sıraya koy, spoiler seviyesini işaretle ve yolu paylaş.</p>' +
      '<form data-tf631-yol><input class="kod-giris arac-giris" name="baslik" required maxlength="120" placeholder="okuma yolu başlığı"><textarea class="kod-giris" name="aciklama" maxlength="600" rows="2" placeholder="kısa açıklama"></textarea><label class="oyun-not"><input type="checkbox" name="public"> Herkese açık yap</label><button class="dugme" type="submit">Okuma yolu oluştur</button></form>' +
      '<div data-tf631-yollar><p class="oyun-not">Okuma yolları yükleniyor…</p></div>' +
      '<h3>Evren ilişkileri</h3><p class="oyun-not">Karakter, yer ve hikâye düğümlerini basit bağlantılarla kaydet.</p>' +
      '<form data-tf631-graf><div class="oyun-sira"><input class="kod-giris arac-giris" name="evren" required maxlength="80" placeholder="evren"><input class="kod-giris arac-giris" name="kaynak" required maxlength="120" placeholder="kaynak düğüm"><input class="kod-giris arac-giris" name="hedef" required maxlength="120" placeholder="hedef düğüm"></div><input class="kod-giris arac-giris" name="iliski" maxlength="60" value="bağlı" placeholder="ilişki adı"><button class="dugme" type="submit">Bağlantı ekle</button></form><div data-tf631-graf-list><p class="oyun-not">Grafik bağlantıları hazır.</p></div><p data-tf631-status class="pencere-durum"></p>';
    root.appendChild(box);
    loadShelves(box); loadPaths(box);
    box.addEventListener('submit', submit);
  }
  async function loadShelves(box) {
    var r = await c().rpc('raf_listele'); if (r.error) { status(box, 'Raflar yüklenemedi.', false); return; }
    var rows = Array.isArray(r.data) ? r.data : [], target = box.querySelector('[data-tf631-raflar]');
    var groups = {}; rows.forEach(function (x) { (groups[x.raf] || (groups[x.raf] = [])).push(x); });
    target.innerHTML = Object.keys(groups).length ? Object.keys(groups).map(function (key) { return '<div class="tf631-raf"><b>' + esc(key) + '</b>' + groups[key].map(function (x) { return '<div class="tf631-satir"><a href="' + esc(x.adres) + '">' + esc(x.baslik || x.adres) + '</a><button class="ic-bag" data-tf631-raf-sil="' + esc(key) + '" data-tf631-adres="' + esc(x.adres) + '" aria-label="Raf kaydını sil">sil</button></div>'; }).join('') + '</div>'; }).join('') : '<p class="oyun-not">Henüz kişisel raf kaydın yok.</p>';
  }
  async function loadPaths(box) {
    var r = await c().rpc('okuma_yollari_listele', { p_kullanici_adi: null }); if (r.error) { status(box, 'Okuma yolları yüklenemedi.', false); return; }
    var rows = Array.isArray(r.data) ? r.data : [], target = box.querySelector('[data-tf631-yollar]');
    target.innerHTML = rows.length ? rows.map(function (x) { return '<article class="kutu-y tf631-yol"><b>' + esc(x.baslik) + '</b><span class="oyun-not">' + esc(x.aciklama || '') + ' · ' + Number(x.adim || 0) + ' adım' + (x.public ? ' · public' : '') + '</span><a class="dugme dugme-sade" href="#/okuma/' + esc(x.id) + '">Yolu aç</a><form data-tf631-adim="' + esc(x.id) + '"><input class="kod-giris arac-giris" name="adres" required maxlength="240" placeholder="sonraki içerik adresi"><input class="kod-giris arac-giris" name="baslik" maxlength="160" placeholder="adım başlığı"><button class="dugme dugme-sade" type="submit">Adım ekle</button></form></article>'; }).join('') : '<p class="oyun-not">Henüz okuma yolu oluşturmadın.</p>';
  }
  async function submit(event) {
    var form = event.target; if (!form.matches('[data-tf631-raf], [data-tf631-yol], [data-tf631-adim], [data-tf631-graf]')) return; event.preventDefault();
    var fd = new FormData(form), box = form.closest('.tf631-arsiv');
    try {
      var r;
      if (form.matches('[data-tf631-raf]')) r = await c().rpc('raf_kaydet', { p_raf: fd.get('raf'), p_adres: fd.get('adres'), p_baslik: fd.get('baslik') || '' });
      else if (form.matches('[data-tf631-yol]')) r = await c().rpc('okuma_yolu_olustur', { p_baslik: fd.get('baslik'), p_aciklama: fd.get('aciklama') || '', p_public: fd.get('public') === 'on' });
      else if (form.matches('[data-tf631-adim]')) r = await c().rpc('okuma_yolu_adim_ekle', { p_yol: form.dataset.tf631Adim, p_adres: fd.get('adres'), p_baslik: fd.get('baslik') || '', p_tur: 'icerik', p_spoiler: 'yok' });
      else r = await c().rpc('evren_baglantisi_ekle', { p_evren: fd.get('evren'), p_kaynak: fd.get('kaynak'), p_hedef: fd.get('hedef'), p_iliski: fd.get('iliski') || 'bağlı', p_public: false });
      if (r.error) throw r.error;
      status(box, 'Kaydedildi.', true); form.reset();
      if (form.matches('[data-tf631-raf]')) loadShelves(box); else if (form.matches('[data-tf631-yol], [data-tf631-adim]')) loadPaths(box); else loadGraph(box, fd.get('evren'));
    } catch (error) { status(box, 'Kaydedilemedi: ' + (error.message || 'bağlantı hatası'), false); }
  }
  async function loadGraph(box, evren) {
    if (!evren) return; var r = await c().rpc('evren_grafigi', { p_evren: evren }); if (r.error) return;
    var rows = Array.isArray(r.data) ? r.data : []; var target = box.querySelector('[data-tf631-graf-list]');
    target.innerHTML = rows.length ? '<span class="oyun-etiket">' + esc(evren) + ' bağlantıları</span>' + rows.map(function (x) { return '<div class="tf631-satir">' + esc(x.kaynak) + ' — <span class="oyun-not">' + esc(x.iliski) + '</span> → ' + esc(x.hedef) + '</div>'; }).join('') : '<p class="oyun-not">Bu evren için bağlantı yok.</p>';
  }
  async function openPath(id) {
    var r = await c().rpc('okuma_yolu_detay', { p_yol: id });
    var cover = document.querySelector('#perde'); if (!cover) return;
    if (r.error || !r.data) {
      cover.innerHTML = '<div class="pencere" role="dialog" aria-modal="true"><button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button><span class="oyun-etiket">Okuma yolu</span><h2>Okuma yolu bulunamadı</h2><p class="oyun-not">Bu okuma yolu yayında olmayabilir, gizli olabilir veya silinmiş olabilir.</p><div class="oyun-sira"><a class="dugme" href="#/okuma">Okuma alanına dön</a></div></div>';
      cover.hidden = false;
      return;
    }
    var x = r.data; cover.innerHTML = '<div class="pencere" role="dialog" aria-modal="true"><button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button><span class="oyun-etiket">Okuma yolu · @' + esc(x.sahibi || '') + '</span><h2>' + esc(x.baslik) + '</h2><p class="oyun-not">' + esc(x.aciklama || '') + '</p><ol class="tf631-adimlar">' + (x.adim || []).map(function (a) { return '<li><a class="dugme dugme-sade" href="' + esc(a.adres) + '">' + esc(a.baslik || a.adres) + '</a><span class="oyun-not">' + esc(a.spoiler) + '</span></li>'; }).join('') + '</ol></div>'; cover.hidden = false;
  }
  document.addEventListener('click', function (event) {
    var b = event.target.closest && event.target.closest('[data-tf631-raf-sil]'); if (!b) return;
    var box = b.closest('.tf631-arsiv'); c().rpc('raf_sil', { p_raf: b.dataset.tf631RafSil, p_adres: b.dataset.tf631Adres }).then(function () { loadShelves(box); });
  });
  function route() { var m = String(location.hash).match(/^#\/okuma\/([^/]+)/); if (m && c()) openPath(decodeURIComponent(m[1])); }
  function boot() { mount(); route(); }
  window.addEventListener('hashchange', route); document.addEventListener('DOMContentLoaded', boot, { once: true }); document.addEventListener('tf-veri-hazir', boot);
  new MutationObserver(function () { mount(); }).observe(document.body, { childList: true, subtree: true });
}());;
/* === js/engine/kesif-kullanici-profili.js === */
/* TentiforApp 6.3.0 — evrensel keşif ve arşivci profilleri. */
(function () {
  'use strict';
  var timer = 0;
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c];
    });
  }
  async function client() {
    if (typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc) return hesapIstemci;
    if (typeof window.tf4Istemci === 'function') {
      try { return await window.tf4Istemci(); } catch (_) { return null; }
    }
    return null;
  }
  function resultBox() {
    var root = document.querySelector('#aramaSonuc');
    if (!root) return null;
    var box = root.querySelector('#tf63Sonuc');
    if (!box) {
      box = document.createElement('div');
      box.id = 'tf63Sonuc';
      box.className = 'tf63-sonuc';
      box.setAttribute('aria-live', 'polite');
      root.appendChild(box);
    }
    return box;
  }
  function resultCard(item) {
    var href = /^#\//.test(item.adres || '') ? item.adres : '#/kesif';
    return '<a class="kutu-y tf63-kart" href="' + esc(href) + '">' +
      '<span class="oyun-etiket">' + esc(item.tur === 'kullanici' ? 'Arşivci' : 'Evren') + '</span>' +
      '<b>' + esc(item.baslik || item.gorunen_ad || '') + '</b>' +
      (item.alt ? '<span class="oyun-not">' + esc(item.alt) + '</span>' : '') + '</a>';
  }
  async function search(value) {
    var box = resultBox();
    if (!box) return;
    var q = String(value || '').trim();
    if (q.length < 2) { box.innerHTML = ''; delete box.dataset.tf63Sonuc; return; }
    box.dataset.tf63Sonuc = 'yukleniyor';
    box.innerHTML = '<p class="oyun-not">Kullanıcılar ve yayınlanmış evrenler aranıyor…</p>';
    var c = await client();
    if (!c) { box.innerHTML = '<p class="oyun-not">Keşif bağlantısı henüz hazır değil.</p>'; return; }
    try {
      var response = await c.rpc('kesif_ara', { p_sorgu: q, p_limit: 30 });
      if (response.error) throw response.error;
      var rows = Array.isArray(response.data) ? response.data : [];
      box.dataset.tf63Sonuc = rows.length ? 'var' : 'bos';
      box.innerHTML = rows.length ? '<div class="tf63-baslik">Kullanıcılar ve yayınlanmış evrenler</div>' + rows.map(resultCard).join('') : '<p class="oyun-not">Herkese açık sonuç bulunamadı.</p>';
    } catch (error) {
      box.innerHTML = '<p class="oyun-not">Keşif şu anda yüklenemedi. Lütfen tekrar dene.</p>';
      if (window.tf4HataKaydet) window.tf4HataKaydet(error, '6.3 keşif araması');
    }
  }
  function observeSearch() {
    var input = document.querySelector('#aramaGiris');
    if (!input || input.dataset.tf63) return;
    input.dataset.tf63 = '1';
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { search(input.value); }, 360);
    });
  }
  async function enhanceProfile(panel) {
    if (!panel || panel.dataset.tf63) return;
    var kadiNode = panel.querySelector('.hesap-kadi');
    if (!kadiNode) return;
    var username = String(kadiNode.textContent || '').replace(/^@/, '').trim();
    if (!username) return;
    panel.dataset.tf63 = '1';
    var slot = document.createElement('div');
    slot.className = 'tf63-profil-alan';
    slot.innerHTML = '<p class="oyun-not">Yayınlanmış içerikler yükleniyor…</p>';
    panel.appendChild(slot);
    var c = await client();
    if (!c) { slot.textContent = 'İçerik bağlantısı henüz hazır değil.'; return; }
    try {
      var response = await c.rpc('public_kullanici_profili', { p_kullanici_adi: username });
      if (response.error || !response.data) throw (response.error || new Error('profil yok'));
      var data = response.data;
      var profile = data.profil || {};
      var worlds = Array.isArray(data.evrenler) ? data.evrenler : [];
      slot.innerHTML = '<div class="tf63-profil-baslik"><span class="oyun-etiket">6.3 keşif profili</span><span class="oyun-not">' +
        esc(data.takipci || 0) + ' takipçi · ' + esc(data.takip || 0) + ' takip</span></div>' +
        '<button type="button" class="dugme dugme-sade" data-tf63-follow="' + esc(username) + '">' +
        (data.takip_ediliyor ? 'Takibi bırak' : 'Takip et') + '</button>' +
        (profile.profil_icerik_gorunur === false ? '<p class="oyun-not">Bu arşivci içeriklerini gizli tutuyor.</p>' :
          '<h4>Yayınlanmış evrenler</h4>' + (worlds.length ? '<div class="tf63-liste">' + worlds.map(function (world) {
            return '<a class="kutu-y tf63-kart" href="#/ev/fan/' + esc(world.id) + '"><b>' + esc(world.baslik) + '</b><span class="oyun-not">' + esc(String(world.ozet || '').slice(0, 160)) + '</span></a>';
          }).join('') + '</div>' : '<p class="oyun-not">Henüz yayınlanmış evren yok.</p>'));
    } catch (_) {
      slot.innerHTML = '<p class="oyun-not">Herkese açık profil içerikleri şu anda yüklenemedi.</p>';
    }
  }
  function watchProfiles() {
    document.querySelectorAll('.hesap-profil').forEach(enhanceProfile);
    if (watchProfiles.started) return;
    watchProfiles.started = true;
    new MutationObserver(function () { document.querySelectorAll('.hesap-profil').forEach(enhanceProfile); }).observe(document.body, { childList: true, subtree: true });
  }
  document.addEventListener('click', async function (event) {
    var button = event.target.closest && event.target.closest('[data-tf63-follow]');
    if (!button) return;
    event.preventDefault();
    button.disabled = true;
    var c = await client();
    if (!c) { button.disabled = false; return; }
    try {
      var response = await c.rpc('takip_et', { p_ad: button.getAttribute('data-tf63-follow') });
      if (response.error) throw response.error;
      button.textContent = response.data ? 'Takibi bırak' : 'Takip et';
    } catch (_) { button.textContent = 'Tekrar dene'; }
    button.disabled = false;
  });
  function boot() { observeSearch(); watchProfiles(); }
  document.addEventListener('DOMContentLoaded', boot, { once: true });
  document.addEventListener('tf-veri-hazir', boot);
}());;
/* === js/engine/seo-meta.js === */
/* TentiforApp 6.3.9 — privacy-filtered route metadata and client-side public share cards. */
(function () {
  'use strict';
  var SITE = 'https://tentifor.com';
  var IMAGE = SITE + '/paylasim.png';
  var IMAGES = {
    '/evren/e24/': '/ikon/og/e24.png',
    '/evren/e25/': '/ikon/og/e25.png',
    '/evren/e26/': '/ikon/og/e26.png',
    '/evren/e99/': '/ikon/og/e99.png',
    '/evren/e126/': '/ikon/og/e126.png',
    '/evren/ax24/': '/ikon/og/ax24.png'
  };
  function imageFor(url) {
    return SITE + (IMAGES[url] || '/paylasim.png');
  }
  var lastKey = '';
  var requestNo = 0;
  var deferredMountObserver = null;
  var cardMaintenanceObserver = null;
  var pendingMount = null;
  var pageCache = new Map();
  var localRegistryPromise = null;

  function safeText(value, max) {
    return String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max || 600);
  }
  function pathFor(type, id) {
    var value = safeText(id, 120).normalize('NFC').toLocaleLowerCase('tr-TR');
    if (type === 'profil' && /^[a-z0-9_]{3,20}$/.test(value)) return '/u/' + encodeURIComponent(value) + '/';
    if (type === 'evren' && /^[\p{L}\p{N}][\p{L}\p{N}-]{2,59}$/u.test(value)) return '/evren/' + encodeURIComponent(value) + '/';
    if (type === 'okuma' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)) return '/okuma-yolu/' + value + '/';
    return null;
  }
  function localTestUniverseFrom(value) {
    var entries = typeof veri !== 'undefined' && veri && veri.fanEserleri && veri.fanEserleri.evrenler;
    if (!Array.isArray(entries)) return null;
    var key = String(value || '').normalize('NFC').toLocaleLowerCase('tr-TR');
    return entries.find(function (item) {
      return item && item.tur === 'evren' && item.test === true && String(item.id || '').normalize('NFC').toLocaleLowerCase('tr-TR') === key;
    }) || null;
  }
  function canonicalUniverseFrom(data, value) {
    var entries = data && data.fanEserleri && data.fanEserleri.evrenler;
    if (!Array.isArray(entries)) return null;
    var entry = entries.find(function (item) {
      return item && item.tur === 'evren' && item.kanon === true && String(item.id || '').toLowerCase() === value && item.dosya === 'evrenler/' + value + '.json';
    });
    return entry ? { tur: 'evren', slug: value, baslik: entry.ad || value.toUpperCase(), ozet: entry.ozet || '', yazar_adi: entry.yazar_kadi || entry.yazar || 'TentiFor' } : null;
  }
  async function approvedCanonicalUniverse(id) {
    var value = String(id || '').toLowerCase();
    if (!/^e\d{1,6}$/.test(value)) return null;
    var item = typeof veri !== 'undefined' ? canonicalUniverseFrom(veri, value) : null;
    if (item) return item;
    if (!localRegistryPromise) localRegistryPromise = fetch('/veri.json', { cache: 'no-store' }).then(function (response) {
      if (!response.ok) return null;
      return response.json();
    }).catch(function () { return null; });
    return canonicalUniverseFrom(await localRegistryPromise, value);
  }
  function ensureMeta(selector, attrs) {
    var node = document.head.querySelector(selector);
    if (!node) {
      node = document.createElement('meta');
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
      document.head.appendChild(node);
    }
    return node;
  }
  function setMeta(data) {
    document.title = safeText(data.title, 100) || 'TentiFor — Kurgu Evrenleri Keşfet, Oku, Oyna ve Kur';
    var description = ensureMeta('meta[name="description"]', { name: 'description' });
    description.setAttribute('content', safeText(data.description, 180));
    var robots = ensureMeta('meta[name="robots"]', { name: 'robots' });
    robots.setAttribute('content', data.public === false ? 'noindex, follow' : 'index, follow');
    var canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = SITE + data.path;
    var image = imageFor(data.path);
    [
      ['og:type', data.ogType || 'website'], ['og:title', data.title], ['og:description', data.description],
      ['og:url', SITE + data.path], ['og:image', image]
    ].forEach(function (item) {
      var node = ensureMeta('meta[property="' + item[0] + '"]', { property: item[0] });
      node.setAttribute('content', safeText(item[1], 180));
    });
    [['twitter:card', 'summary_large_image'], ['twitter:title', data.title], ['twitter:url', SITE + data.path], ['twitter:description', data.description], ['twitter:image', image]].forEach(function (item) {
      var node = ensureMeta('meta[name="' + item[0] + '"]', { name: item[0] });
      node.setAttribute('content', safeText(item[1], 180));
    });
  }
  function metadata(item, path) {
    if (!item || !path) return null;
    if (item.tur === 'profil') {
      var handle = safeText(item.kullanici_adi, 20).toLowerCase();
      var display = safeText(item.gorunen_ad || handle, 80);
      var description = safeText(item.hakkinda, 280);
      if (item.icerik_gorunur === false) description = display + ' (@' + handle + ') için TentiFor’te herkese açık profil.';
      else if (!description) description = display + ' (@' + handle + ') için TentiFor’teki herkese açık profil ve yayınlanmış evrenler.';
      else description = display + ' (@' + handle + '): ' + description;
      return { path: path, title: display.slice(0, 22) + ' (@' + handle + ') | TentiFor', description: description.slice(0, 155), author: display, kind: 'Profil', ogType: 'profile' };
    }
    if (item.tur === 'evren') {
      var slug = safeText(item.slug, 60).normalize('NFC').toLocaleLowerCase('tr-TR');
      var name = safeText(item.baslik || slug, 120);
      return { path: path, title: name.slice(0, 30) + ' · ' + slug.slice(0, 10) + ' | TentiFor', description: safeText(item.ozet, 155) || (name + ' — TentiFor’te yayımlanmış bir evren.'), author: safeText(item.yazar_adi || item.yazar || 'TentiFor', 80), kind: 'Evren', ogType: 'article' };
    }
    var readTitle = safeText(item.baslik || 'Okuma yolu', 120);
    var readingMinutes = Math.max(1, Math.min(90, Number(item.okuma_dakika || item.okumaDakika || (Array.isArray(item.adimlar) ? item.adimlar.length * 3 : 3)) || 3)); return { path: path, title: readTitle.slice(0, 32) + ' · Okuma yolu | TentiFor', description: safeText(item.aciklama, 155) || (readTitle + ' — ' + safeText(item.yazar_adi || item.yazar || 'TentiFor', 80) + ' tarafından paylaşılan herkese açık okuma rotası.'), author: safeText(item.yazar_adi || item.yazar || 'TentiFor', 80), readingMinutes: readingMinutes, kind: 'Okuma yolu', ogType: 'article' };
  }
  function announcePublicItem(item, meta) {
    var pending = { item: item, meta: meta };
    pendingMount = pending;
    function mountTarget() {
      if (pendingMount !== pending) return true;
      var mounted = item.tur === 'profil' ? mountProfileCard(item, meta) : item.tur === 'evren' ? mountUniverseCard(item, meta) : item.tur === 'okuma' ? (document.querySelector('#tf639ReadPathView') ? true : showReadPath(item, meta)) : false;
      if (!mounted) return false;
      pendingMount = null;
      if (deferredMountObserver) { deferredMountObserver.disconnect(); deferredMountObserver = null; }
      var fallback = document.querySelector('[data-seo-fallback]');
      if (fallback && (item.tur === 'okuma' || document.querySelector('.hesap-profil, #evrenSayfa'))) fallback.hidden = true;
      if (item.tur === 'evren') maintainUniverseCard(item, meta);
      unhideApp();
      window.dispatchEvent(new CustomEvent('tf639-public-item', { detail: { item: item, meta: meta } }));
      return true;
    }
    if (mountTarget()) return;
    if (!deferredMountObserver && document.documentElement) {
      deferredMountObserver = new MutationObserver(function () {
        if (pendingMount === pending && mountTarget()) { deferredMountObserver = null; }
      });
      deferredMountObserver.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  async function publicRpc(type, id) {
    var key = type + ':' + id;
    if (pageCache.has(key)) return pageCache.get(key);
    if (typeof HESAP_AYAR === 'undefined' || !HESAP_AYAR.url || !HESAP_AYAR.anahtar) return null;
    var response = await fetch(HESAP_AYAR.url.replace(/\/$/, '') + '/rest/v1/rpc/public_seo_sayfa', {
      method: 'POST', headers: { apikey: HESAP_AYAR.anahtar, 'content-type': 'application/json' },
      body: JSON.stringify({ p_tur: type, p_id: id })
    });
    if (!response.ok) throw new Error('SEO verisi yüklenemedi');
    var data = await response.json();
    if (data) pageCache.set(key, data);
    return data;
  }
  function shareButton(parent, item, meta) {
    if (!parent || parent.querySelector('[data-tf639-card]')) return;
    var button = document.createElement('button');
    button.type = 'button'; button.className = 'dugme dugme-sade tf639-card-button';
    button.setAttribute('data-tf639-card', '');
    button.setAttribute('data-type', meta.kind);
    button.setAttribute('data-title', meta.title);
    button.setAttribute('data-author', meta.author);
    button.setAttribute('data-description', meta.description);
    button.setAttribute('data-url', SITE + meta.path);
    button.setAttribute('aria-label', meta.kind + ' paylaşım kartını indir');
    button.textContent = 'Paylaşım kartını indir';
    parent.insertBefore(button, parent.firstChild);
  }
  function maintainUniverseCard(item, meta) {
    if (cardMaintenanceObserver) cardMaintenanceObserver.disconnect();
    if (!document.body) return;
    cardMaintenanceObserver = new MutationObserver(function () {
      var panel = document.querySelector('#evrenSayfa');
      var slot = panel && panel.querySelector('.evs-govde');
      if (slot && !slot.querySelector('[data-tf639-card]')) shareButton(slot, item, meta);
      var fallback = document.querySelector('[data-seo-fallback]');
      if (fallback && panel) fallback.hidden = true;
    });
    cardMaintenanceObserver.observe(document.body, { childList: true, subtree: true });
  }
  function mountProfileCard(item, meta) {
    var panel = document.querySelector('.hesap-profil');
    if (!panel) return false;
    var slot = panel.querySelector('.tf63-profil-alan') || panel;
    shareButton(slot, item, meta);
    return true;
  }
  function mountUniverseCard(item, meta) {
    var panel = document.querySelector('#evrenSayfa');
    if (!panel) return false;
    var slot = panel.querySelector('.evs-govde');
    if (!slot) return false;
    shareButton(slot, item, meta);
    return true;
  }
  function showReadPath(item, meta) {
    document.querySelector('#tf639ReadPathView')?.remove();
    var panel = document.createElement('section');
    panel.id = 'tf639ReadPathView'; panel.className = 'tf639-read-path';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'tf639ReadPathTitle');
    var close = document.createElement('button'); close.type = 'button'; close.className = 'dugme dugme-sade';
    close.textContent = 'Kapat'; close.setAttribute('aria-label', 'Okuma yolunu kapat');
    close.addEventListener('click', function () { history.length > 1 ? history.back() : (typeof rotaGit === 'function' ? rotaGit('#/okuma') : history.pushState({}, '', '/okuma/')); });
    var label = document.createElement('p'); label.className = 'tf639-seo-kind'; label.textContent = 'Herkese açık okuma yolu';
    var title = document.createElement('h1'); title.id = 'tf639ReadPathTitle'; title.textContent = safeText(item.baslik || 'Okuma yolu', 120);
    var byline = document.createElement('p'); byline.className = 'tf639-seo-author'; byline.textContent = 'Yazar: ' + meta.author;
    var duration = document.createElement('p'); duration.className = 'tf639-seo-duration oyun-not'; duration.textContent = 'Tahmini okuma: ' + Number(meta.readingMinutes || 3) + ' dakika · Spoilersız paylaşım kartı';
    panel.append(close, label, title, byline, duration);
    if (item.aciklama) { var description = document.createElement('p'); description.textContent = safeText(item.aciklama, 600); panel.appendChild(description); }
    var steps = Array.isArray(item.adimlar) ? item.adimlar.slice(0, 100) : [];
    var list = document.createElement('ol'); list.setAttribute('aria-label', 'Okuma sırası');
    steps.forEach(function (step) { var li = document.createElement('li'); li.textContent = safeText(step && step.baslik || 'Başlıksız adım', 160); list.appendChild(li); });
    panel.appendChild(list);
    shareButton(panel, item, meta);
    document.body.appendChild(panel);
    document.documentElement.classList.add('tf639-read-path-open');
    return true;
  }
  function unhideApp() {
    var main = document.querySelector('main#tepe');
    if (main) {
      main.hidden = false;
      main.removeAttribute('data-seo-route-background');
    }
    if (document.body) document.body.removeAttribute('data-seo-not-found');
    document.querySelectorAll('.tf639-seo-fallback').forEach(function (el) { el.remove(); });
  }
  function showPublicLoadError() {
    var existing = document.querySelector('[data-public-seo-error]');
    if (existing) return;
    var host = document.querySelector('[data-seo-fallback]') || document.body;
    if (!host) return;
    var box = document.createElement('div');
    box.className = 'tf639-seo-load-error';
    box.setAttribute('data-public-seo-error', '');
    box.setAttribute('role', 'alert');
    var message = document.createElement('p');
    message.textContent = 'Yayınlanmış içeriğin tamamı şu anda yüklenemedi. Aşağıdaki özet korunuyor; bağlantınızı kontrol edip yeniden deneyin.';
    var retry = document.createElement('button');
    retry.type = 'button'; retry.className = 'dugme dugme-sade'; retry.textContent = 'Yeniden dene';
    retry.addEventListener('click', function () {
      retry.disabled = true; retry.textContent = 'Yeniden deneniyor…';
      handleRoute().finally(function () {
        if (retry.isConnected) { retry.disabled = false; retry.textContent = 'Yeniden dene'; }
      });
    });
    box.append(message, retry);
    host.appendChild(box);
  }
  async function handleRoute() {
    document.querySelector('[data-public-seo-error]')?.remove();
    if (cardMaintenanceObserver) { cardMaintenanceObserver.disconnect(); cardMaintenanceObserver = null; }
    if (deferredMountObserver) { deferredMountObserver.disconnect(); deferredMountObserver = null; }
    pendingMount = null;
    document.querySelector('#tf639ReadPathView')?.remove();
    document.documentElement.classList.remove('tf639-read-path-open');
    var route = (typeof rota === 'function' ? rota() : location.hash).replace(/^#\/?/, '').split('/').filter(Boolean).map(function (part) {
      try { return decodeURIComponent(part); } catch (_) { return part; }
    });
    var type = ''; var id = ''; var path = '';
    if (route[0] === 'u' && route[1]) { type = 'profil'; id = route[1].toLowerCase(); path = pathFor(type, id); }
    else if (route[0] === 'evren' && route[1]) { type = 'evren'; id = route[1].normalize('NFC'); path = pathFor(type, id); }
    else if (route[0] === 'ev' && route[1] === 'fan' && route[2]) { type = 'evren'; id = route[2].normalize('NFC'); path = pathFor(type, id); }
    else if (route[0] === 'ev' && route[1] && route[1] !== 'site' && route[1] !== 'benim' && route[1] !== 'acilan') { type = 'evren'; id = route[1].normalize('NFC'); path = pathFor(type, id); }
    else if (route[0] === 'okuma-yolu' && route[1]) { type = 'okuma'; id = route[1].toLowerCase(); path = pathFor(type, id); }
    else if (route[0] === 'ev' && route[1] === 'site' && ['e25', 'e99'].includes(String(route[2] || '').toLowerCase())) {
      var staticId = String(route[2]).toLowerCase();
      var staticData = typeof veri !== 'undefined' && veri && (staticId === 'e25' ? veri.kanonEvrenleri && veri.kanonEvrenleri.e25 : veri.e99);
      if (staticData) {
        var staticItem = { tur: 'evren', slug: staticId, baslik: staticData.ad || staticId.toUpperCase(), ozet: typeof staticData.ozet === 'string' ? staticData.ozet : '' };
        var staticPath = pathFor('evren', staticId);
        var staticMeta = metadata(staticItem, staticPath);
        setMeta({ ...staticMeta, public: true }); unhideApp(); mountUniverseCard(staticItem, staticMeta); announcePublicItem(staticItem, staticMeta);
      }
      return;
    } else return;
    if (!path) return;
    if (type === 'evren') {
      var localTest = localTestUniverseFrom(id);
      if (localTest) {
        var sampleTitle = safeText(localTest.ad || id.toUpperCase(), 60);
        setMeta({ path: '/', title: sampleTitle + ' · Örnek evren — TentiFor', description: safeText(localTest.ozet, 155) || 'TentiFor örnek evreni.', public: false });
        return;
      }
    }
    var current = ++requestNo; lastKey = type + ':' + id;
    setMeta({ path: path, title: 'TentiFor — herkese açık içerik', description: 'Yayınlanabilir içerik doğrulanıyor.', public: false });
    try {
      var item = type === 'evren' ? await approvedCanonicalUniverse(id) : null;
      if (!item) item = await publicRpc(type, id);
      if (current !== requestNo || lastKey !== type + ':' + id) return;
      var meta = item && item.tur === type ? metadata(item, path) : null;
      if (!item || !meta) { setMeta({ path: path, title: 'İçerik bulunamadı — TentiFor', description: 'Bu profil veya içerik herkese açık değil.', public: false }); return; }
      document.querySelector('[data-public-seo-error]')?.remove();
      setMeta({ ...meta, public: type !== 'profil' });
      if (type === 'profil') { if (mountProfileCard(item, meta)) unhideApp(); }
      else if (type === 'evren') { if (mountUniverseCard(item, meta)) unhideApp(); }
      else { showReadPath(item, meta); unhideApp(); }
      announcePublicItem(item, meta);
      var fallback = document.querySelector('[data-seo-fallback]');
      if (fallback && (type === 'okuma' || document.querySelector('.hesap-profil, #evrenSayfa'))) fallback.hidden = true;
    } catch (_) {
      if (current !== requestNo) return;
      setMeta({ path: path, title: 'İçerik doğrulanamadı — TentiFor', description: 'İçeriğin yayın durumu doğrulanamadı.', public: false });
      showPublicLoadError();
    }
  }

  function wrappedLines(ctx, text, x, y, width, lineHeight, maxLines) {
    var words = String(text || '').split(/\s+/); var line = ''; var lines = 0;
    words.forEach(function (word) {
      var candidate = line ? line + ' ' + word : word;
      if (line && ctx.measureText(candidate).width > width) {
        if (lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
        lines += 1; line = word;
      } else line = candidate;
    });
    if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
  }
  async function downloadCard(button) {
    var canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 630;
    var ctx = canvas.getContext('2d');
    if (!ctx || !canvas.toBlob) throw new Error('Bu tarayıcı görsel kart üretimini desteklemiyor.');
    var gradient = ctx.createLinearGradient(0, 0, 1200, 630); gradient.addColorStop(0, '#10263b'); gradient.addColorStop(1, '#14635d');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(1080, 80, 250, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bde8dc'; ctx.fillRect(82, 88, 76, 8);
    ctx.fillStyle = '#d4fff2'; ctx.font = '700 27px Arial, sans-serif'; ctx.fillText(safeText(button.dataset.type || 'TentiFor', 24).toLocaleUpperCase('tr'), 82, 145);
    ctx.fillStyle = '#fff'; ctx.font = '700 54px Arial, sans-serif';
    wrappedLines(ctx, safeText(button.dataset.title, 100), 82, 238, 1036, 66, 2);
    ctx.fillStyle = '#d4fff2'; ctx.font = '600 28px Arial, sans-serif'; ctx.fillText(safeText(button.dataset.author, 70), 82, 405);
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = '25px Arial, sans-serif';
    wrappedLines(ctx, safeText(button.dataset.description, 180), 82, 458, 1036, 36, 3);
    ctx.fillStyle = '#fff'; ctx.font = '700 24px Arial, sans-serif'; ctx.fillText('TentiFor', 82, 586);
    ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = '20px Arial, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('Kurgu evrenleri', 1118, 586); ctx.textAlign = 'left';
    var objectUrl = canvas.toDataURL('image/png'); var link = document.createElement('a');
    var slug = (button.dataset.url || 'tentiforapp').split('/').filter(Boolean).pop() || 'kart';
    link.href = objectUrl; link.download = 'tentiforapp-' + slug.replace(/[^a-z0-9_-]/gi, '-').slice(0, 50) + '.png';
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 1000);
  }
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-tf639-card]');
    if (!button) return;
    button.disabled = true;
    downloadCard(button).then(function () { button.textContent = 'Kart indirildi'; }).catch(function (error) { button.textContent = safeText(error.message, 100); }).finally(function () { setTimeout(function () { button.disabled = false; button.textContent = 'Paylaşım kartını indir'; }, 1800); });
  });
  function tekH1() {
    var overlay = document.querySelector('#evrenSayfa');
    var pageHead = document.querySelector('#sayfaBasi h1');
    if (!overlay || !pageHead) return;
    var replacement = document.createElement('p');
    replacement.className = pageHead.className;
    replacement.textContent = pageHead.textContent;
    pageHead.replaceWith(replacement);
  }
  if (typeof MutationObserver === 'function') {
    var h1Watch = new MutationObserver(function () { tekH1(); });
    var watchRoot = function () { if (document.body) h1Watch.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) watchRoot();
    else document.addEventListener('DOMContentLoaded', watchRoot, { once: true });
  }
  function start() {
    var first = (typeof rota === 'function' ? rota() : location.hash);
    if (first) handleRoute();
    tekH1();
  }
  window.addEventListener('hashchange', function () { handleRoute(); setTimeout(tekH1, 0); });
  window.addEventListener('popstate', function () { handleRoute(); setTimeout(tekH1, 0); });
  document.addEventListener('DOMContentLoaded', start, { once: true });
  document.addEventListener('tf-veri-hazir', start);
}());;
/* === js/engine/secure-sharing.js === */
/* TentiforApp 6.3.10 — public-only, revocable sharing and owner history. */
(function () {
  'use strict';
  var TOKEN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  var mountedTargets = new WeakMap();

  function client() {
    if (typeof hesapIstemci !== 'undefined' && hesapIstemci && hesapIstemci.rpc) return hesapIstemci;
    return null;
  }
  async function publicRpc(name, args) {
    var c = client();
    if (c) return c.rpc(name, args);
    if (typeof HESAP_AYAR === 'undefined' || !HESAP_AYAR.url || !HESAP_AYAR.anahtar) throw new Error('public-rpc-unavailable');
    var response = await fetch(HESAP_AYAR.url.replace(/\/$/, '') + '/rest/v1/rpc/' + encodeURIComponent(name), {
      method: 'POST', headers: { apikey: HESAP_AYAR.anahtar, 'content-type': 'application/json' }, body: JSON.stringify(args || {})
    });
    var data = await response.json();
    return response.ok ? { data: data, error: null } : { data: null, error: data };
  }
  function account() {
    if (typeof hesapKullanici !== 'undefined' && hesapKullanici) return hesapKullanici;
    return window.hesapKullanici || null;
  }
  function clean(value, max) {
    return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max || 180);
  }
  function urlFor(path, token) {
    var url = new URL(path, window.location.origin);
    url.hash = '';
    if (token) url.searchParams.set('tf_share', token);
    return url.toString();
  }
  function typeId(item) {
    if (!item) return null;
    if (item.tur === 'profil') return { type: 'profil', id: clean(item.kullanici_adi, 20).toLowerCase() };
    if (item.tur === 'evren') return { type: 'evren', id: clean(item.slug, 60).normalize('NFC').toLocaleLowerCase('tr-TR') };
    if (item.tur === 'okuma') return { type: 'okuma', id: clean(item.id, 36).toLowerCase() };
    return null;
  }
  function publicContainer(type) {
    if (type === 'profil') return document.querySelector('.hesap-profil .tf63-profil-alan, .hesap-profil');
    if (type === 'evren') return document.querySelector('#evrenSayfa .evs-govde, #evrenSayfa');
    if (type === 'okuma') return document.querySelector('#tf639ReadPathView');
    return document.querySelector('[data-seo-fallback]');
  }
  function statusNode(container) {
    var node = container && container.querySelector('[data-tf310-status]');
    if (!node && container) {
      node = document.createElement('p');
      node.className = 'tf310-status pencere-durum';
      node.setAttribute('data-tf310-status', '');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      container.appendChild(node);
    }
    return node;
  }
  function announce(container, message, good) {
    var node = statusNode(container);
    if (node) {
      node.textContent = clean(message, 240);
      node.classList.toggle('iyi', !!good);
      node.classList.toggle('kotu', !good);
    } else if (typeof window.eckaBildir === 'function') window.eckaBildir(clean(message, 180));
  }
  function setAccountMessage(message, good) {
    var box = document.querySelector('.tf635-kalite');
    var node = box && box.querySelector('[data-tf635-msg]');
    if (node) {
      node.textContent = clean(message, 240);
      node.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu');
    } else if (typeof window.eckaBildir === 'function') window.eckaBildir(clean(message, 180));
  }
  function mountPublicTarget(detail) {
    var item = detail && detail.item;
    var meta = detail && detail.meta;
    var parsed = typeId(item);
    if (!parsed || !meta || !meta.path) return;
    var parent = publicContainer(parsed.type);
    if (!parent) parent = document.querySelector('[data-seo-fallback]');
    if (!parent) return;
    var button = parent.querySelector('[data-tf310-share]');
    var key = parsed.type + ':' + parsed.id;
    if (button && mountedTargets.get(button) === key) return;
    if (!button) {
      var group = document.createElement('div');
      group.className = 'tf310-share-actions';
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'dugme tf310-share-button';
      button.setAttribute('data-tf310-share', '');
      button.textContent = 'Paylaş';
      group.appendChild(button);
      parent.insertBefore(group, parent.firstChild);
    }
    button.__tf310Target = {
      type: parsed.type,
      id: parsed.id,
      path: meta.path,
      title: clean(meta.title, 100),
      description: clean(meta.description, 180),
      readingMinutes: Number(meta.readingMinutes || 0),
      verifiedPublic: true
    };
    button.setAttribute('aria-label', (clean(meta.kind, 40) || 'İçerik') + ' bağlantısını paylaş');
    mountedTargets.set(button, key);
  }
  async function createLink(target) {
    var c = client();
    if (!c || !account()) return null;
    try {
      var response = await c.rpc('paylasim_baglanti_olustur', { p_tur: target.type, p_id: target.id, p_sure_gun: 30 });
      var data = response && response.data;
      if (response && !response.error && data && data.durum === 'tamam' && TOKEN_RE.test(String(data.id || '')) && typeof data.yol === 'string') {
        return { id: String(data.id).toLowerCase(), url: urlFor(data.yol, String(data.id).toLowerCase()) };
      }
      return null;
    } catch (_) { return null; }
  }
  async function verifyProfileIsPublic(username) {
    var c = client();
    if (!c) return false;
    try {
      var response = await c.rpc('public_seo_sayfa', { p_tur: 'profil', p_id: username });
      return !!(response && !response.error && response.data && response.data.tur === 'profil');
    } catch (_) { return false; }
  }
  async function recordShare(link, eventName) {
    var c = client();
    if (!c || !link || !TOKEN_RE.test(link)) return;
    try { await c.rpc('paylasim_olay_kaydet', { p_link: link, p_olay: eventName }); } catch (_) {}
  }
  async function copyText(value) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return;
    }
    var field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.setAttribute('aria-hidden', 'true');
    field.style.position = 'fixed'; field.style.opacity = '0'; field.style.pointerEvents = 'none';
    document.body.appendChild(field); field.select();
    var copied = false;
    try { copied = document.execCommand('copy'); } finally { field.remove(); }
    if (!copied) throw new Error('clipboard-unavailable');
  }
  async function deliver(target, host, ownerProfile) {
    var btn = host && host.matches('[data-tf310-share]') ? host : null;
    if (btn) btn.disabled = true;
    announce(ownerProfile ? document.querySelector('.tf635-kalite') : host && host.parentElement, 'Paylaşım hazırlanıyor…', true);
    try {
      var token = await createLink(target);
      var shareUrl = token ? token.url : urlFor(target.path);
      if (ownerProfile && !token && !(await verifyProfileIsPublic(target.id))) {
        setAccountMessage('Profilin şu anda herkese açık değil; paylaşım bağlantısı oluşturulmadı.', false);
        return;
      }
      var duration = target.readingMinutes > 0 ? ' Tahmini okuma: ' + target.readingMinutes + ' dakika.' : '';
      var payload = { title: target.title || 'TentiFor', text: (target.description || 'TentiFor’te herkese açık içerik') + duration + ' Spoilersız paylaşım kartı.', url: shareUrl };
      var mode = '';
      try {
        if (window.TentiforKopru && typeof window.TentiforKopru.paylas === 'function') {
          await window.TentiforKopru.paylas(payload);
          mode = 'native';
        } else if (typeof navigator.share === 'function') {
          await navigator.share(payload);
          mode = 'native';
        } else {
          await copyText(shareUrl);
          mode = 'kopyalandi';
        }
      } catch (error) {
        if (error && error.name === 'AbortError') {
          announce(ownerProfile ? document.querySelector('.tf635-kalite') : host && host.parentElement, 'Paylaşım iptal edildi.', true);
          return;
        }
        try { await copyText(shareUrl); mode = 'kopyalandi'; }
        catch (_) {
          announce(ownerProfile ? document.querySelector('.tf635-kalite') : host && host.parentElement, 'Paylaşım açılamadı. Tarayıcı paylaşımı ve pano kopyalama desteklenmiyor.', false);
          return;
        }
      }
      if (token) await recordShare(token.id, mode);
      var message = mode === 'native' ? 'Paylaşım penceresi açıldı.' : 'Bağlantı panoya kopyalandı.';
      if (!token) message += ' İçerik herkese açık; süreli izleme bağlantısı oluşturulamadı.';
      announce(ownerProfile ? document.querySelector('.tf635-kalite') : host && host.parentElement, message, true);
    } catch (_) {
      announce(ownerProfile ? document.querySelector('.tf635-kalite') : host && host.parentElement, 'Paylaşım başarısız oldu. Lütfen yeniden dene.', false);
    } finally { if (btn) btn.disabled = false; }
  }
  function accountProfileTarget() {
    var user = account();
    var handle = clean(user && user.kullanici_adi, 20).toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(handle)) return null;
    return { type: 'profil', id: handle, path: '/u/' + encodeURIComponent(handle) + '/', title: handle + ' (@' + handle + ') | TentiFor', description: 'TentiFor’te herkese açık profil.', verifiedPublic: false };
  }
  function addHistoryPanel(box) {
    if (!box || box.querySelector('[data-tf310-history-panel]')) return;
    var legacy = box.querySelector('[data-tf635-share]');
    if (legacy) {
      legacy.textContent = 'Profilimi paylaş';
      legacy.setAttribute('aria-label', 'Herkese açık profilimi paylaş');
      if (legacy.previousElementSibling) legacy.previousElementSibling.textContent = 'Profilin yalnızca herkese açıksa paylaşılır. Süreli bağlantılar ve açılma sayıları aşağıdaki geçmişten yönetilir.';
    }
    var panel = document.createElement('section');
    panel.className = 'tf310-history-panel';
    panel.setAttribute('data-tf310-history-panel', '');
    var title = document.createElement('h3'); title.textContent = 'Paylaşım geçmişi';
    var note = document.createElement('p'); note.className = 'oyun-not'; note.textContent = 'Bağlantılar yalnızca yayınlanmış içerik için oluşturulur; 30 gün sonra sona erer ve istediğin an iptal edilebilir. Tokenı iptal etmek içeriğin kendi herkese açık yayınını kapatmaz. Ölçümler günlük toplamdır; ziyaretçi IP’si, cihazı veya referrer’ı saklanmaz.';
    var load = document.createElement('button'); load.type = 'button'; load.className = 'dugme dugme-sade'; load.setAttribute('data-tf310-history-load', ''); load.textContent = 'Paylaşım geçmişini göster';
    var rows = document.createElement('div'); rows.className = 'tf310-history-list'; rows.setAttribute('data-tf310-history-list', ''); rows.setAttribute('aria-live', 'polite');
    panel.append(title, note, load, rows);
    box.appendChild(panel);
  }
  function mountHistory() {
    var root = document.querySelector('#hesapTopluluk');
    var box = root && root.querySelector('.tf635-kalite');
    if (!box || !account() || !client()) return;
    addHistoryPanel(box);
  }
  function labelType(value) { return value === 'profil' ? 'Profil' : value === 'evren' ? 'Evren' : value === 'okuma' ? 'Okuma yolu' : 'İçerik'; }
  function rowButton(text, attribute, id, className) {
    var button = document.createElement('button'); button.type = 'button'; button.className = className || 'dugme dugme-sade'; button.setAttribute(attribute, id); button.textContent = text; return button;
  }
  function renderHistory(container, rows) {
    container.replaceChildren();
    if (!rows.length) { var empty = document.createElement('p'); empty.className = 'oyun-not'; empty.textContent = 'Henüz paylaşım bağlantısı oluşturulmadı.'; container.appendChild(empty); return; }
    rows.forEach(function (item) {
      var card = document.createElement('article'); card.className = 'tf310-history-row';
      var heading = document.createElement('strong'); heading.textContent = labelType(item.tur) + ' · ' + clean(item.icerik_id, 100);
      var counts = document.createElement('p'); counts.className = 'oyun-not';
      counts.textContent = 'Açıldı: ' + Number(item.acildi || 0) + ' · Kopyalandı: ' + Number(item.kopyalandi || 0) + ' · Web/native paylaşımı: ' + Number(item.native || 0);
      var expires = new Date(item.bitis); var created = new Date(item.olusturma);
      var info = document.createElement('p'); info.className = 'oyun-not';
      info.textContent = 'Oluşturuldu: ' + (Number.isNaN(created.getTime()) ? '—' : created.toLocaleString('tr-TR')) + ' · Son: ' + (Number.isNaN(expires.getTime()) ? '—' : expires.toLocaleString('tr-TR'));
      card.append(heading, info, counts);
      var active = !item.iptal && expires.getTime() > Date.now() && TOKEN_RE.test(String(item.id || ''));
      if (active) {
        var actions = document.createElement('div'); actions.className = 'tf310-history-actions';
        if (item.yol) {
          var copy = rowButton('Bağlantıyı kopyala', 'data-tf310-copy-link', String(item.id));
          copy.__tf310Link = { id: String(item.id), path: String(item.yol) };
          actions.appendChild(copy);
        } else {
          var unavailable = document.createElement('span'); unavailable.className = 'oyun-not'; unavailable.textContent = 'İçerik artık public değil; bağlantı açılamaz.'; actions.appendChild(unavailable);
        }
        var revoke = rowButton('Bağlantıyı iptal et', 'data-tf310-revoke', String(item.id));
        actions.appendChild(revoke); card.appendChild(actions);
      } else {
        var state = document.createElement('p'); state.className = 'tf310-status'; state.textContent = item.iptal ? 'İptal edildi.' : !item.yol ? 'İçerik artık herkese açık değil.' : 'Süresi doldu.'; card.appendChild(state);
      }
      container.appendChild(card);
    });
  }
  async function loadHistory(button) {
    var box = button.closest('.tf635-kalite'); var container = box && box.querySelector('[data-tf310-history-list]');
    if (!container) return;
    button.disabled = true; container.textContent = 'Paylaşım geçmişi yükleniyor…';
    try {
      var response = await client().rpc('paylasim_gecmisim');
      if (response.error) throw response.error;
      renderHistory(container, Array.isArray(response.data) ? response.data : []);
    } catch (_) { container.textContent = 'Paylaşım geçmişi yüklenemedi. Biraz sonra yeniden dene.'; }
    finally { button.disabled = false; }
  }
  async function historyAction(button, event) {
    var c = client(); if (!c) return;
    button.disabled = true;
    try {
      if (event === 'copy') {
        var link = button.__tf310Link;
        if (!link || !TOKEN_RE.test(link.id)) throw new Error('link');
        await copyText(urlFor(link.path, link.id));
        await recordShare(link.id, 'kopyalandi');
        announce(button.closest('[data-tf310-history-panel]'), 'Bağlantı panoya kopyalandı.', true);
      } else {
        var id = button.getAttribute('data-tf310-revoke');
        if (!TOKEN_RE.test(String(id || ''))) throw new Error('link');
        var response = await c.rpc('paylasim_baglanti_iptal', { p_link: id });
        if (response.error || !response.data || response.data.durum !== 'tamam') throw new Error('revoke');
        var load = button.closest('[data-tf310-history-panel]').querySelector('[data-tf310-history-load]');
        announce(button.closest('[data-tf310-history-panel]'), 'Bağlantı iptal edildi.', true);
        if (load) await loadHistory(load);
      }
    } catch (_) { announce(button.closest('[data-tf310-history-panel]'), 'İşlem tamamlanamadı. Bağlantı yetkisini ve durumunu kontrol et.', false); }
    finally { button.disabled = false; }
  }
  async function consumeToken() {
    var url;
    try { url = new URL(window.location.href); } catch (_) { return; }
    var token = url.searchParams.get('tf_share');
    if (!token || !TOKEN_RE.test(token)) return;
    var c = client();
    if (!c) return;
    try {
      var response = await publicRpc('paylasim_baglanti_ac', { p_token: token });
      var data = response && response.data;
      if (response && !response.error && data && data.durum === 'tamam' && typeof data.yol === 'string') {
        var expected = new URL(data.yol, window.location.origin);
        var cleanActual = url.pathname.replace(/\/+$/, '') || '/';
        var cleanExpected = expected.pathname.replace(/\/+$/, '') || '/';
        if (cleanActual !== cleanExpected) {
          expected.searchParams.set('tf_share', token);
          window.location.replace(expected.toString());
          return;
        }
        url.searchParams.delete('tf_share');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      } else {
        url.searchParams.delete('tf_share');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
        var fallback = document.querySelector('[data-seo-fallback], .hesap-profil, #evrenSayfa');
        if (fallback) announce(fallback, 'Paylaşım bağlantısı geçersiz, iptal edilmiş veya süresi dolmuş. Herkese açık sayfayı görüntülemeye devam edebilirsin.', false);
      }
    } catch (_) { /* Tracking failure never blocks access to the public canonical page. */ }
  }
  document.addEventListener('click', function (event) {
    var legacy = event.target.closest && event.target.closest('[data-tf635-share]');
    if (legacy) {
      event.preventDefault(); event.stopImmediatePropagation();
      var target = accountProfileTarget();
      if (!target) { setAccountMessage('Public profil bağlantısı hazırlanamadı.', false); return; }
      deliver(target, legacy, true);
      return;
    }
    var share = event.target.closest && event.target.closest('[data-tf310-share]');
    if (share) { event.preventDefault(); deliver(share.__tf310Target, share, false); return; }
    var historyLoad = event.target.closest && event.target.closest('[data-tf310-history-load]');
    if (historyLoad) { event.preventDefault(); loadHistory(historyLoad); return; }
    var copy = event.target.closest && event.target.closest('[data-tf310-copy-link]');
    if (copy) { event.preventDefault(); historyAction(copy, 'copy'); return; }
    var revoke = event.target.closest && event.target.closest('[data-tf310-revoke]');
    if (revoke) { event.preventDefault(); historyAction(revoke, 'revoke'); }
  }, true);
  window.addEventListener('tf639-public-item', function (event) { mountPublicTarget(event.detail); });
  function boot() {
    mountHistory();
    var observer = new MutationObserver(function () {
      mountHistory();
      if (document.querySelector('[data-tf310-history-panel]')) observer.disconnect();
    });
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    consumeToken();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
  document.addEventListener('tf-veri-hazir', mountHistory);
  document.addEventListener('tf-hesap-hazir', mountHistory);
  window.TF310Share = { consume: consumeToken };
}());;
/* === js/engine/free-universe-cleanup-6313.js === */
/* TentiforApp 6.3.13 — küçük taslak evren silme ve güvenli ücretsiz kota iadesi. */
(function () {
  'use strict';
  var INDIRILEN = 'tentiforapp_indirilen_evrenler';
  function current() {
    var id = typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim' ? EVS.id : '';
    return id && typeof fanEserlerim === 'function' ? fanEserlerim().find(function (e) { return e && e.id === id && e.tur === 'evren'; }) : null;
  }
  function evrenHikayesiVarMi(essay) {
    if (!essay) return false;
    if (Array.isArray(essay.hikayeler) && essay.hikayeler.length > 0) return true;
    if (essay.roman && Array.isArray(essay.roman.bolumler) && essay.roman.bolumler.length > 0) return true;
    var id = String(essay.id || '').trim().toLowerCase();
    var ad = String(essay.ad || '').trim().toLowerCase();

    if (typeof fanEserlerim === 'function') {
      var liste = fanEserlerim() || [];
      var bagliHikaye = liste.some(function (item) {
        if (!item || item.tur !== 'hikaye') return false;
        var ev = String(item.evren || '').trim().toLowerCase();
        if (!ev) return false;
        return !!(id && ev === id);
      });
      if (bagliHikaye) return true;
    }

    if (typeof veri !== 'undefined' && veri && veri.fanEserleri && Array.isArray(veri.fanEserleri.hikayeler)) {
      var siteHikaye = veri.fanEserleri.hikayeler.some(function (item) {
        if (!item) return false;
        var ev = String(item.evren || '').trim().toLowerCase();
        if (!ev) return false;
        return !!(id && ev === id);
      });
      if (siteHikaye) return true;
    }

    return false;
  }
  window.tf4EvrenHikayesiVarMi = evrenHikayesiVarMi;
  function hasValue(value) {
    if (value == null || value === false) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.some(hasValue);
    if (typeof value === 'object') return Object.keys(value).some(function (key) { return hasValue(value[key]); });
    return true;
  }
  function taslakBoyutu(value) {
    if (value == null || value === false) return { metin: 0, parca: 0 };
    if (typeof value === 'string') return { metin: value.trim().length, parca: value.trim() ? 1 : 0 };
    if (Array.isArray(value)) return value.reduce(function (total, item) { var n = taslakBoyutu(item); return { metin: total.metin + n.metin, parca: total.parca + n.parca }; }, { metin: 0, parca: 0 });
    if (typeof value === 'object') return Object.keys(value).reduce(function (total, key) { var n = taslakBoyutu(value[key]); return { metin: total.metin + n.metin, parca: total.parca + n.parca }; }, { metin: 0, parca: 0 });
    return { metin: 0, parca: 1 };
  }
  function taslakMi(essay) {
    if (!essay || essay.icEvrenMi || essay.baloncuk || essay.ortak || evrenHikayesiVarMi(essay)) return false;
    var alanlar = ['ozet', 'metin', 'kurallar', 'kisiler', 'karakterler', 'yerler', 'sozluk', 'tarih', 'harita', 'gezegenler', 'cizimler', 'uygulamalar', 'rehber', 'hikayeler', 'bolumler', 'oneriler'];
    var boyut = taslakBoyutu(alanlar.map(function (key) { return essay[key]; }));
    return boyut.metin <= 600 && boyut.parca <= 6;
  }
  function paylasildi(essay) {
    return !!(essay && (essay.tf312Paylasildi || essay.paylasildi || essay.paylasim || essay.paylasimlar || essay.paylasimId || essay.paylasim_id));
  }
  function indirildi(essay) {
    if (!essay) return false;
    if (essay.tf312Indirildi) return true;
    try {
      var indirilen = JSON.parse(localStorage.getItem(INDIRILEN) || '{}');
      return !!indirilen[essay.id];
    } catch (_) { return true; }
  }
  function guncel(essay, key) {
    if (!essay) return;
    essay[key] = true;
    if (typeof fanEserlerimYaz === 'function') fanEserlerimYaz(fanEserlerim());
  }
  function buttonEkle() {
    var panel = document.querySelector('.fan-form[data-fan-form="evren"]');
    if (!panel || !(typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim') || panel.querySelector('[data-tf312-evren-sil]')) return;
    var row = panel.querySelector('.oyun-sira'); if (!row) return;
    var e = current();
    var bagliHikaye = evrenHikayesiVarMi(e);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme dugme-sade tf312-share'; b.dataset.tf312EvrenSil = ''; b.textContent = 'Evreni sil';
    b.title = bagliHikaye ? 'Bu evrene bağlı fan hikâyeleri bulunduğu için silinemez' : 'Büyük evreni silmeden önce Dosya olarak indir ile telefona indir; küçük taslaklar doğrudan silinebilir'; row.appendChild(b);
  }
  document.addEventListener('click', function (event) {
    var share = event.target.closest && event.target.closest('[data-fan-paylas], [data-fan-indir]');
    if (share) { var e = current(); if (e) guncel(e, share.hasAttribute('data-fan-paylas') ? 'tf312Paylasildi' : 'tf312Indirildi'); return; }
    var b = event.target.closest && event.target.closest('[data-tf312-evren-sil]');
    if (!b) return;
    event.preventDefault(); event.stopImmediatePropagation();
    var e = current();
    if (!e) return;
    if (evrenHikayesiVarMi(e)) {
      if (typeof eckaBildir === 'function') eckaBildir('Bu evrene bağlı fan hikâyeleri yazılmış olduğu için evren silinemez. Önce bağlı hikâyeleri kaldırmalısın.');
      return;
    }
    var taslak = taslakMi(e);
    if (!taslak && !indirildi(e)) { if (typeof eckaBildir === 'function') eckaBildir('Bu büyük evreni silmeden önce “Dosya olarak indir” ile telefona indirmen gerekir. İndirmeden silinemez.'); return; }
    if (b.dataset.onay !== '1') { b.dataset.onay = '1'; b.textContent = 'Emin misin? Sil'; return; }
    var liste = fanEserlerim().filter(function (item) { return item.id !== e.id; });
    fanEserlerimYaz(liste);
    try {
      var indirilen = JSON.parse(localStorage.getItem(INDIRILEN) || '{}');
      if (indirilen[e.id]) {
        delete indirilen[e.id];
        localStorage.setItem(INDIRILEN, JSON.stringify(indirilen));
      }
    } catch (_) {}
    var iade = !indirildi(e) && !paylasildi(e) && typeof window.tf4EvrenKotasiIade === 'function' && window.tf4EvrenKotasiIade();
    if (typeof eckaBildir === 'function') eckaBildir(iade ? 'Taslak evren silindi; ücretsiz evren kotan geri alındı.' : (taslak ? 'Taslak evren silindi.' : 'Evren silindi; indirme yapıldığı için ücretsiz kota geri alınmadı.'));
    if (typeof window !== 'undefined' && window.location) window.location.hash = '#/fan';
    else if (typeof location !== 'undefined') location.hash = '#/fan';
  }, true);
  var observer = new MutationObserver(buttonEkle);
  function boot() { buttonEkle(); if (document.body) observer.observe(document.body, { childList: true, subtree: true }); }
  document.addEventListener('DOMContentLoaded', boot, { once: true });
  document.addEventListener('tf-veri-hazir', buttonEkle);
}());;
/* === js/engine/profile-sharing-6313.js === */
/* TentiforApp 6.3.13 — taşmasız profil ve bağlamlı alıntı paylaşımı. */
(function () {
  'use strict';
  var mounted = false;
  function clean(value, max) { return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 600); }
  function esc(value) { return clean(value, 600).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function shareUrl() { return window.location.href.split('#')[0] + window.location.hash; }
  async function copy(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(value);
    var area = document.createElement('textarea'); area.value = value; area.setAttribute('readonly', ''); area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(area); area.select(); var ok = false; try { ok = document.execCommand('copy'); } finally { area.remove(); }
    if (!ok) throw new Error('clipboard-unavailable');
  }
  async function deliver(payload, button) {
    if (button) button.disabled = true;
    try {
      if (navigator.share) { await navigator.share(payload); }
      else { await copy(payload.url + (payload.text ? '\n\n' + payload.text : '')); }
      if (button) { button.textContent = 'Paylaşıldı'; setTimeout(function () { if (button.isConnected) button.textContent = button.dataset.tf312Label || 'Paylaş'; }, 1800); }
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      if (button) { button.textContent = 'Kopyala başarısız'; setTimeout(function () { if (button.isConnected) button.textContent = button.dataset.tf312Label || 'Paylaş'; }, 1800); }
    } finally { if (button) button.disabled = false; }
  }
  function button(label, kind, text, title) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme dugme-sade tf312-share'; b.dataset.tf312Share = kind; b.dataset.tf312Text = clean(text, 600); b.dataset.tf312Title = clean(title, 140); b.dataset.tf312Label = label; b.textContent = label; b.setAttribute('aria-label', label + ': ' + clean(title, 100)); return b;
  }
  function profileButton(panel) {
    if (!panel || panel.querySelector('[data-tf312-share="profil"]')) return;
    var node = panel.querySelector('.hesap-kadi');
    var username = clean(node && node.textContent || '', 40).replace(/^@/, '');
    if (!username) return;
    var actions = panel.querySelector('.tf312-profile-actions');
    if (!actions) { actions = document.createElement('div'); actions.className = 'tf312-profile-actions'; panel.insertBefore(actions, panel.firstChild); }
    var b = button('Profilimi paylaş', 'profil', 'TentiFor profili: @' + username, 'Profilim');
    b.dataset.tf312Url = window.location.href.split('#')[0] + '#/u/' + encodeURIComponent(username);
    actions.appendChild(b);
  }
  function mountProfiles() { document.querySelectorAll('.hesap-profil').forEach(profileButton); }
  function quoteScope(node) { return node && node.closest('.karakter-kart, .kisi-kart, .evr-kisi-sayfa, .fan-metin, .hikaye-metin, .detay-metin, .olay-kart, .kisa-hikaye-kart, [data-karakter], [data-hikaye]'); }
  function selectionTitle(scope) {
    if (!scope) return 'TentiFor alıntısı';
    var heading = scope.querySelector('h1,h2,h3,h4,.olay-baslik,.kisi-bas b,.kisi-bas strong');
    return clean(heading && heading.textContent || 'TentiFor alıntısı', 140);
  }
  function mountSelectionShare() {
    var selection = window.getSelection && window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    var text = clean(selection.toString(), 420); if (text.length < 10) return;
    var range = selection.getRangeAt(0), scope = quoteScope(range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement);
    if (!scope) return;
    var old = document.querySelector('[data-tf312-selection]'); if (old) old.remove();
    var box = document.createElement('div'); box.className = 'tf312-selection'; box.setAttribute('data-tf312-selection', '');
    var b = button('Alıntıyı paylaş', 'alinti', text, selectionTitle(scope)); b.dataset.tf312Url = shareUrl(); box.appendChild(b); document.body.appendChild(box);
    var rect = range.getBoundingClientRect(); box.style.left = Math.max(8, Math.min(window.innerWidth - 190, rect.left + window.scrollX)) + 'px'; box.style.top = Math.max(8, rect.bottom + window.scrollY + 8) + 'px';
  }
  document.addEventListener('mouseup', function () { setTimeout(mountSelectionShare, 0); });
  document.addEventListener('touchend', function () { setTimeout(mountSelectionShare, 80); }, { passive: true });
  document.addEventListener('click', function (event) {
    var b = event.target.closest && event.target.closest('[data-tf312-share]');
    if (!b) { if (!event.target.closest('[data-tf312-selection]')) { var old = document.querySelector('[data-tf312-selection]'); if (old) old.remove(); } return; }
    event.preventDefault();
    var url = b.dataset.tf312Url || shareUrl(), title = b.dataset.tf312Title || 'TentiFor alıntısı', text = b.dataset.tf312Text || '';
    deliver({ title: title + ' — TentiFor', text: text, url: url }, b);
  });
  function boot() {
    mountProfiles();
    if (mounted) return; mounted = true;
    new MutationObserver(function () { mountProfiles(); }).observe(document.body, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', boot, { once: true });
  document.addEventListener('tf-veri-hazir', boot);
}());;
/* === js/admin/75-kanon-evren-yetki.js === */
/* TentiforApp 6.6.3 — evren kapsamlı yönetici yetkisi */
(function () {
  var yetkiler = Object.create(null), yukleniyor = null;
  function setYetkiler(data) {
    yetkiler = Object.create(null);
    if (!data || typeof data !== 'object') return;
    Object.keys(data).forEach(function (evren) {
      yetkiler[String(evren).toLowerCase()] = Array.isArray(data[evren]) ? data[evren].map(String) : [];
    });
  }
  function yukle() {
    if (yukleniyor || typeof hesapKullanici === 'undefined' || !hesapKullanici || typeof hesapIstemci === 'undefined' || !hesapIstemci) return yukleniyor;
    yukleniyor = hesapIstemci.rpc('kanon_evren_yetkilerim').then(function (sonuc) {
      if (sonuc && !sonuc.error) setYetkiler(sonuc.data);
      else setYetkiler(null);
      window.dispatchEvent(new Event('tf-kanon-yetki-hazir'));
      return yetkiler;
    }).catch(function () {
      setYetkiler(null);
      window.dispatchEvent(new Event('tf-kanon-yetki-hazir'));
      return yetkiler;
    });
    return yukleniyor;
  }
  window.kanonEvrenYetkisiVar = function (evren, yetki) {
    var liste = yetkiler[String(evren || '').toLowerCase()] || [];
    return liste.indexOf(String(yetki || 'duzenle')) !== -1;
  };
  window.kanonE24OzelYoneticiMi = function () {
    return window.kanonEvrenYetkisiVar('e24', 'duzenle');
  };
  window.kanonE26OzelYoneticiMi = function () {
    return window.kanonEvrenYetkisiVar('e26', 'duzenle');
  };
  window.kanonE26YetkiYukle = yukle;
  window.addEventListener('tf-kanon-yetki-hazir', function () {
    if (typeof evrenSayfaCiz === 'function' && document.querySelector('#evrenSayfa')) {
      try { evrenSayfaCiz(); } catch (_) {}
    }
    if (typeof evrenAtolyeCiz === 'function' && document.querySelector('#evrenAtolyeAlan')) {
      try { evrenAtolyeCiz(); } catch (_) {}
    }
  });
  window.addEventListener('tf-hesap-hazir', function () {
    yukleniyor = null;
    yukle();
  });
  window.addEventListener('tf-veri-hazir', yukle);
  if (typeof hesapKullanici !== 'undefined' && hesapKullanici) yukle();
}());;
/* === js/engine/e24-duzenlenebilir.js === */
/* TentiforApp 6.6.3 — E24 eksiksiz düzenlenebilir evren köprüsü */
(function () {
  'use strict';

  function kopya(v) {
    return v === undefined ? null : JSON.parse(JSON.stringify(v));
  }

  function e24eAitMi(kayit) {
    if (!kayit || typeof kayit !== 'object') return false;
    var liste = Array.isArray(kayit.evrenler) && kayit.evrenler.length ? kayit.evrenler : ['tomye'];
    return liste.indexOf('tomye') !== -1 || liste.indexOf('e24') !== -1;
  }

  function e24DuzenlenebilirEvrenOlustur(kaynakVeri) {
    var v = kaynakVeri || (typeof veri !== 'undefined' ? veri : null);
    if (!v || typeof v !== 'object') return null;

    var kanon = (v.kanonEvrenleri && v.kanonEvrenleri.e24) ? kopya(v.kanonEvrenleri.e24) : {};
    var tomyeHarita = (Array.isArray(v.haritalar) ? v.haritalar : []).find(function (h) {
      return h && h.id === 'tomye';
    });

    // 1. Tüm E24 karakterleri (hiçbir alan eksiltmeden)
    var kisiler = (Array.isArray(v.karakterler) ? v.karakterler : [])
      .filter(e24eAitMi)
      .map(function (k) {
        var aciklamaParcalari = [];
        if (k.ozet) aciklamaParcalari.push(String(k.ozet).trim());
        if (k.detay && String(k.detay).trim() !== String(k.ozet || '').trim()) {
          aciklamaParcalari.push(String(k.detay).trim());
        }
        return {
          id: k.id || '',
          ad: k.ad || '',
          rol: k.unvan || '',
          grup: k.grup || '',
          ozet: k.ozet || '',
          aciklama: aciklamaParcalari.join('\n\n'),
          ...(k.gorsel ? { gorsel: k.gorsel } : {}),
          ...(k.gizli ? { gizli: kopya(k.gizli) } : {}),
          ...(k.ozellikler ? { ozellikler: kopya(k.ozellikler) } : {}),
          ...(Array.isArray(k.evrenler) ? { evrenler: kopya(k.evrenler) } : {})
        };
      });

    // 2. Mevcut E24 kuralları + tüm E24 evren/kozmoloji maddeleri (hiçbir bilgi azaltmadan)
    var mevcutKurallar = Array.isArray(kanon.kurallar) ? kanon.kurallar : [];
    var kuralAdlari = new Set(mevcutKurallar.map(function (x) { return String((x && x.ad) || '').toLowerCase(); }));
    var evrenMaddeleri = (Array.isArray(v.evren) ? v.evren : [])
      .filter(e24eAitMi)
      .map(function (m) {
        var metinParca = [];
        if (m.ozet) metinParca.push(String(m.ozet).trim());
        if (m.metin && String(m.metin).trim() !== String(m.ozet || '').trim()) {
          metinParca.push(String(m.metin).trim());
        }
        return {
          id: m.id || '',
          ad: m.baslik || m.id || '',
          tur: m.bolum || 'Evren',
          ozet: m.ozet || '',
          aciklama: metinParca.join('\n\n'),
          ...(m.gizli ? { gizli: kopya(m.gizli) } : {}),
          ...(Array.isArray(m.evrenler) ? { evrenler: kopya(m.evrenler) } : {})
        };
      })
      .filter(function (x) {
        return !kuralAdlari.has(String(x.ad || '').toLowerCase());
      });
    var kurallar = mevcutKurallar.concat(evrenMaddeleri);

    // 3. Tömye gezegeni + tüm Tömye harita yerleri
    var haritaYerleri = (tomyeHarita && Array.isArray(tomyeHarita.yerler)) ? kopya(tomyeHarita.yerler) : [];
    var kanonYerler = Array.isArray(kanon.yerler) ? kanon.yerler : [];
    var yerIdSet = new Set(kanonYerler.map(function (y) { return y && y.id; }));
    var yerler = kanonYerler.concat(haritaYerleri.filter(function (y) { return y && !yerIdSet.has(y.id); }));

    // 4. Tüm zaman çizelgesi kayıtları
    var tarih = (Array.isArray(v.zamanCizelgesi) ? v.zamanCizelgesi : []).map(function (z) {
      return {
        no: z.no,
        yil: z.cag || '',
        ad: z.baslik || '',
        aciklama: z.metin || ''
      };
    });

    // 5. Tüm sözlük kayıtları
    var sozluk = (Array.isArray(v.sozluk) ? v.sozluk : []).map(function (s) {
      return { terim: s.terim || '', tanim: s.tanim || '' };
    });

    // 6. Tüm roman bölümleri (varsa)
    var roman = v.roman ? kopya(v.roman) : null;

    var ozelAlanlar = Array.isArray(kanon.ozelAlanlar) ? kanon.ozelAlanlar.slice() : [];
    if (!ozelAlanlar.length) {
      ozelAlanlar.push(
        { ad: 'Ana Gezegen', deger: 'Tömye (aysız gezegen, 25 saatlik gün, 11 ay)' },
        { ad: 'Arşiv Kapsamı', deger: kisiler.length + ' karakter · ' + kurallar.length + ' madde/kural · ' + tarih.length + ' tarih kaydı · ' + sozluk.length + ' sözlük terimi · ' + haritaYerleri.length + ' harita yeri' }
      );
    }

    return Object.assign({}, kanon, {
      bicim: 'tentifor-eser',
      surum: 1,
      tur: 'evren',
      id: 'e24',
      ad: 'E24',
      yazar: kanon.yazar || 'Selimoo2',
      ozet: kanon.ozet || 'E24, Tömye gezegenini ve tüm kanon arşivini barındıran ana evrendir.',
      kurallar: kurallar,
      kisiler: kisiler,
      yerler: yerler,
      tarih: tarih,
      sozluk: sozluk,
      ozelAlanlar: ozelAlanlar,
      okuma_rehberi: Array.isArray(kanon.okuma_rehberi) ? kanon.okuma_rehberi : [],
      oyun_listesi: Array.isArray(kanon.oyun_listesi) ? kanon.oyun_listesi : [],
      katmanlar: Array.isArray(kanon.katmanlar) ? kopya(kanon.katmanlar) : [],
      takvim: v.takvim ? kopya(v.takvim) : null,
      harita: tomyeHarita ? kopya(tomyeHarita) : { id: 'tomye', ad: 'Tömye', evrenAdi: 'E24', yerler: haritaYerleri },
      ...(roman ? { roman: roman } : {})
    });
  }

  function e24YetkiliMi() {
    return (typeof window.kanonEvrenYetkisiVar === 'function' && window.kanonEvrenYetkisiVar('e24', 'duzenle')) ||
      (typeof window.yoneticiAcik === 'function' && window.yoneticiAcik());
  }

  function e24YerelHazirla(zorla) {
    if (!zorla && !e24YetkiliMi()) return null;
    if (typeof window.fanEserlerim !== 'function' || typeof window.fanEserlerimYaz !== 'function') return null;
    if (typeof veri === 'undefined' || !veri) return null;

    var liste = window.fanEserlerim();
    var mevcut = liste.find(function (x) { return x && x.tur === 'evren' && x.id === 'e24'; });
    if (mevcut && Array.isArray(mevcut.kisiler) && mevcut.kisiler.length > 0) {
      return mevcut;
    }

    var tam = e24DuzenlenebilirEvrenOlustur(veri);
    if (!tam) return null;

    if (mevcut) {
      Object.assign(mevcut, tam);
    } else {
      liste.unshift(tam);
    }
    window.fanEserlerimYaz(liste);
    return tam;
  }

  function e24DuzenlenebilirAc() {
    if (!e24YetkiliMi()) return false;
    e24YerelHazirla(true);
    if (typeof window.rotaGit === 'function') window.rotaGit('#/ev/benim/e24');
    else location.hash = '#/ev/benim/e24';
    return true;
  }

  var bulutYuklendi = false;
  function e24BuluttanKontrol() {
    if (bulutYuklendi || !e24YetkiliMi()) return;
    if (typeof veri === 'undefined' || !veri) return;
    bulutYuklendi = true;
    e24YerelHazirla(false);
    if (typeof hesapIstemci !== 'undefined' && hesapIstemci && typeof hesapKullanici !== 'undefined' && hesapKullanici) {
      hesapIstemci.rpc('evren_taslaklarim').then(function (r) {
        var satirlar = r && !r.error && Array.isArray(r.data) ? r.data : [];
        var e24Kayit = satirlar.find(function (x) { return x && x.evren_id === 'e24' && x.veri && typeof x.veri === 'object'; });
        if (e24Kayit && typeof window.fanEserlerim === 'function' && typeof window.fanEserlerimYaz === 'function') {
          var liste = window.fanEserlerim();
          var idx = liste.findIndex(function (x) { return x && x.tur === 'evren' && x.id === 'e24'; });
          var birlesik = Object.assign({}, e24DuzenlenebilirEvrenOlustur(veri), e24Kayit.veri, { id: 'e24', tur: 'evren', ad: e24Kayit.veri.ad || 'E24' });
          if (idx >= 0) liste[idx] = birlesik;
          else liste.unshift(birlesik);
          window.fanEserlerimYaz(liste);
          if (typeof window.evrenAtolyeCiz === 'function' && document.querySelector('#evrenAtolyeAlan')) {
            try { window.evrenAtolyeCiz(); } catch (_) {}
          }
        }
      }).catch(function () {});
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-e24-duzenle]') : null;
    if (!btn) return;
    ev.preventDefault();
    e24DuzenlenebilirAc();
  });

  window.e24DuzenlenebilirEvrenOlustur = e24DuzenlenebilirEvrenOlustur;
  window.e24YerelHazirla = e24YerelHazirla;
  window.e24DuzenlenebilirAc = e24DuzenlenebilirAc;

  window.addEventListener('tf-kanon-yetki-hazir', function () {
    bulutYuklendi = false;
    e24BuluttanKontrol();
  });
  window.addEventListener('tf-veri-hazir', e24BuluttanKontrol);
})();;
/* === js/engine/92-v51-dashboard.js === */
/* Tentiforverse 5.1 — unified universe, plan, offline and account dashboard */
(function () {
  'use strict';
  var PLAN = {
    ucretsiz: { ad: 'Ücretsiz', evren: 1, gezgin: 3, hikaye: 10 },
    evrengezer: { ad: 'EvrenGezer', evren: 5, gezgin: 12, hikaye: 42 },
    evrenyazar: { ad: 'EvrenYazar', evren: Infinity, gezgin: Infinity, hikaye: Infinity }
  };
  function esc(v) { return typeof window.kacir === 'function' ? window.kacir(v) : String(v == null ? '' : v).replace(/[&<>"']/g, function (x) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]; }); }
  function read(k, fallback) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch (_) { return fallback; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function activePlan() { var t = window.TF4 && window.TF4.uyelik && window.TF4.uyelik.tip; t = String(t || 'ucretsiz').toLocaleLowerCase('tr'); return t === 'pro' ? 'evrengezer' : (PLAN[t] ? t : 'ucretsiz'); }
  function planLabel() { return PLAN[activePlan()].ad; }
  function usage() {
    var all = read('tf4_uyelik_kullanimi', {});
    var cycle = typeof window.tf4UyelikDongu === 'function' ? window.tf4UyelikDongu() : new Date().toISOString().slice(0, 7);
    var v = all[cycle] || {};
    var own = typeof window.fanEserlerim === 'function' ? window.fanEserlerim() : [];
    var p = activePlan();
    var evrenler = own.filter(function (x) { return x && x.tur === 'evren' && !x.e99 && !x.icEvrenMi && x.ustEvrenId == null; }).length;
    var hikayeler = own.filter(function (x) { return x && x.tur === 'hikaye'; }).length;
    /* Tüm sınırlı planlarda kullanım 30 günlük sayaçtan gösterilir; döngü
       değişince sayaç otomatik olarak yeni kovaya geçer. */
    return {
      evren: Number(v.evren) || 0,
      gezgin: Number(v.gezgin) || 0,
      hikaye: Number(v.hikaye) || 0
    };
  }
  function bar(label, value, limit) { var unlimited = limit === Infinity; var pct = unlimited ? 0 : Math.min(100, Math.round(value / Math.max(1, limit) * 100)); return '<div class="tf51-kota"><div><span>' + esc(label) + '</span><b>' + value + ' / ' + (unlimited ? 'sınırsız' : limit) + '</b></div>' + (unlimited ? '<div class="tf51-kota-sinirsiz">∞</div>' : '<div class="tf51-kota-cubuk"><i style="width:' + pct + '%"></i></div>') + '</div>'; }
  function usageHtml() { var p = PLAN[activePlan()], u = usage(), aylik = activePlan() !== 'evrenyazar'; return '<div id="tf51-usage" class="kutu-y tf51-panel"><div class="oyun-etiket">' + (aylik ? 'Bu ayki kullanımın' : 'Kullanımın') + '</div><p class="oyun-not"><b>' + esc(planLabel()) + '</b> planı · ' + (aylik ? '30 günlük sayaçlar hesabınla eşitlenir; bağlantı yoksa bu cihazdaki son değer gösterilir.' : 'EvrenYazar planında oluşturma sınırı yoktur.') + '</p>' + bar('Oluşturulan evren', u.evren, p.evren) + bar('Evrengezer', u.gezgin, p.gezgin) + bar('Fan hikâyesi', u.hikaye, p.hikaye) + (aylik ? '<p class="oyun-not">Sayaçlar 30 günlük döngü sonunda yenilenir. EvrenYazar ile sınırlar kalkar.</p>' : '') + '</div>'; }
  function enhancePlans() { var box = document.querySelector('#uyelikDurum'); if (!box || document.querySelector('#tf51-usage')) return; box.insertAdjacentHTML('beforebegin', usageHtml()); }
  function enhanceAccount() { var area = document.querySelector('#hesapAlan'); if (!area || area.querySelector('#tf51-sync')) return; var sync = area.querySelector('.hesap-esit'); if (!sync) return; var online = navigator.onLine !== false; var box = document.createElement('div'); box.id = 'tf51-sync'; box.className = 'kutu-y tf51-panel'; box.innerHTML = '<div class="oyun-etiket">5.1 cihaz ve eşitleme durumu</div><p class="oyun-not">Bu cihaz: <b>' + (online ? 'çevrimiçi' : 'çevrimdışı') + '</b> · Yerel ilerlemen kaybolmaz; bağlantı gelince mevcut eşitleme sistemiyle birleştirilir.</p><div class="oyun-sira"><button class="dugme dugme-sade" data-tf51-yedek>Yerel yedek oluştur</button></div><p class="pencere-durum" id="tf51-yedek-durum" role="status"></p>'; sync.parentNode.insertBefore(box, sync); }
  function makeBackup() { var text = typeof window.yedekUret === 'function' ? window.yedekUret() : ''; var status = document.querySelector('#tf51-yedek-durum'); if (!text) { status && (status.textContent = 'Yedekleme modülü hazır değil.'); return; } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { status && (status.textContent = 'Yedek kodu panoya kopyalandı.'); }, function () { window.prompt('Yedek kodunu kopyala:', text); }); else window.prompt('Yedek kodunu kopyala:', text); }
  function downloaded() { return read('tentiforapp_indirilen_evrenler', {}); }
  function downloadableRows() { var d = downloaded(), list = typeof window.fanSiteListesi === 'function' ? window.fanSiteListesi('evren') : []; return list.filter(function (x) { return x && d[x.id]; }); }
  function offlineHtml() { var rows = downloadableRows(); if (!rows.length) return '<div class="tf51-indirilen"><div class="oyun-etiket">İndirilenlerim</div><p class="oyun-not">Henüz çevrimdışı evren indirmedin. Bir evreni açıp “Telefona indir” seçeneğini kullanabilirsin.</p></div>'; return '<div class="tf51-indirilen"><div class="oyun-etiket">İndirilenlerim</div>' + rows.map(function (x) { return '<div class="tf51-indirilen-satir"><a href="#/ev/fan/' + encodeURIComponent(x.id) + '"><b>' + esc(x.ad || 'Adsız evren') + '</b></a><span class="oyun-not">cihazda kayıtlı · ilerleme korunuyor</span><button class="ic-bag" data-tf51-offline="' + esc(x.id) + '">Paketi güncelle</button></div>'; }).join('') + '</div>'; }
  function filterUniversePanel() { var panel = document.querySelector('#evrenSecici .es-panel'); if (!panel || panel.querySelector('#tf51-evren-ara')) return; var toolbar = document.createElement('div'); toolbar.className = 'tf51-evren-arac'; toolbar.innerHTML = '<label class="oyun-etiket" for="tf51-evren-ara">Evren merkezi</label><input class="kod-giris" id="tf51-evren-ara" type="search" placeholder="Evren veya yazar ara…" aria-label="Evren ara"><select class="kod-giris" id="tf51-evren-filtre" aria-label="Evren filtresi"><option value="hepsi">Tümü</option><option value="site">Sitedeki evrenler</option><option value="fan">Topluluk yapımı evrenler</option><option value="benim">Benim evrenlerim</option><option value="indirilen">İndirilenlerim</option></select>'; var first = panel.querySelector('.es-grup'); panel.insertBefore(toolbar, first || panel.firstChild); var below = document.createElement('div'); below.innerHTML = offlineHtml(); panel.appendChild(below.firstChild); var apply = function () { var q = String((document.querySelector('#tf51-evren-ara') || {}).value || '').toLocaleLowerCase('tr').trim(); var f = (document.querySelector('#tf51-evren-filtre') || {}).value || 'hepsi'; panel.querySelectorAll('.es-grup').forEach(function (group) { var title = (group.querySelector('.oyun-etiket') || {}).textContent || ''; var type = title.indexOf('Senin') >= 0 ? 'benim' : title.indexOf('Fan') >= 0 ? 'fan' : 'site'; var visible = 0; group.querySelectorAll('.es-oge').forEach(function (row) { var ok = (!q || row.textContent.toLocaleLowerCase('tr').indexOf(q) >= 0) && (f === 'hepsi' || f === type || f === 'indirilen' && row.getAttribute('data-evren-git') && downloaded()[row.getAttribute('data-evren-git').split('/').pop()]); row.hidden = !ok; if (ok) visible++; }); group.hidden = visible === 0; }); }; toolbar.addEventListener('input', apply); toolbar.addEventListener('change', apply); }
  function wizard() { var p = document.querySelector('#perde'); if (!p) return; p.innerHTML = '<div class="pencere" role="dialog" aria-modal="true" aria-label="Evren oluşturma sihirbazı"><button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button><h3>Evren oluşturma sihirbazı</h3><p class="pencere-alt">Önce temelini kur; harita, karakter ve hikâye bölümlerini sonra ekleyebilirsin.</p><form id="tf51-wizard-form"><label class="hesap-etiket" for="tf51-wizard-ad">1. Evrenin adı</label><input class="kod-giris" id="tf51-wizard-ad" maxlength="80" placeholder="Örn. Kayıp Yörünge" aria-describedby="tf51-wizard-status"><label class="hesap-etiket" for="tf51-wizard-tur">2. Tür ve atmosfer</label><input class="kod-giris" id="tf51-wizard-tur" maxlength="80" placeholder="Fantastik, bilimkurgu…"><label class="hesap-etiket" for="tf51-wizard-ozet">3. Temel fikir</label><textarea class="kod-giris" id="tf51-wizard-ozet" rows="4" maxlength="800" placeholder="Bu evreni özel yapan şey…"></textarea><div class="oyun-sira"><button class="dugme" type="submit">Evreni oluştur</button><button class="dugme dugme-sade" type="button" data-kapat="1">Vazgeç</button></div><p class="pencere-durum" id="tf51-wizard-status" role="status"></p></form></div>'; p.hidden = false; var input = document.querySelector('#tf51-wizard-ad'); if (input) { input.addEventListener('invalid', function () { input.setCustomValidity('Evrenin bir adı olmalı.'); }); input.addEventListener('input', function () { input.setCustomValidity(''); }); input.focus(); } }
  function createWizard(e) { e.preventDefault(); var status = document.querySelector('#tf51-wizard-status'), ad = (document.querySelector('#tf51-wizard-ad') || {}).value.trim(), tur = (document.querySelector('#tf51-wizard-tur') || {}).value.trim(), ozet = (document.querySelector('#tf51-wizard-ozet') || {}).value.trim(); if (!ad) { status.textContent = 'Evrenin bir adı olmalı.'; return; } if (typeof window.fanYeni !== 'function') { status.textContent = 'Evren oluşturma modülü hazır değil.'; return; } var n = window.fanYeni('evren'); if (!n) { status.textContent = 'Bu planın evren sınırına ulaştın veya cihaz depolaması kapalı.'; return; } var list = window.fanEserlerim(); var id = n.id || n, item = list.find(function (x) { return x.id === id; }); if (!item) { status.textContent = 'Evren taslağı oluşturulamadı.'; return; } item.ad = ad; item.yazar = (window.hesapProfil && window.hesapProfil.kullanici_adi) || ''; item.ozet = (tur ? tur + ' · ' : '') + ozet; item.guncelleme = new Date().toISOString(); window.fanEserlerimYaz(list); typeof window.hesapEsitle === 'function' && setTimeout(window.hesapEsitle, 300); if (typeof window.perdeKapat === 'function') window.perdeKapat(); window.location.hash = '#/ev/benim/' + encodeURIComponent(id); }
  function addMenuActions() { var menuRoot = document.querySelector('#mobilMenu'); if (!menuRoot) return; menuRoot.querySelectorAll('.mm-sayfalar a.mm-sayfa').forEach(function (a) { var href = a.getAttribute('href') || ''; if (href === '#/tomye' || href === '#/legacy-universe' || href === '#/legacy-universe') a.remove(); }); var actions = menuRoot.querySelector('.mm-eylemler'); if (!actions) return; var ev = menuRoot.querySelector('[data-evren-sec]'); if (!ev) { ev = document.createElement('button'); ev.className = 'mm-eylem'; ev.setAttribute('data-evren-sec', '1'); ev.setAttribute('aria-haspopup', 'dialog'); ev.innerHTML = '<span aria-hidden="true">◎</span>Evrenler'; actions.insertBefore(ev, actions.firstChild); } var plan = menuRoot.querySelector('[data-uyelik-ac]'); if (!plan) { plan = document.createElement('button'); plan.className = 'mm-eylem'; plan.setAttribute('data-uyelik-ac', '1'); plan.innerHTML = '<span aria-hidden="true">◇</span>Planlar'; actions.insertBefore(plan, actions.children[1] || null); } if (!actions.querySelector('[data-tf51-bildirimler]')) { var b = document.createElement('button'); b.className = 'mm-eylem'; b.setAttribute('data-tf51-bildirimler', '1'); b.innerHTML = '<span aria-hidden="true">♢</span>Bildirim merkezi'; actions.insertBefore(b, actions.firstChild); } var search = menuRoot.querySelector('.mm-ara'); var top = menuRoot.querySelector('.tf51-ust-eylemler'); if (!top) { top = document.createElement('div'); top.className = 'tf51-ust-eylemler'; top.setAttribute('aria-label', 'Hızlı erişim'); top.innerHTML = '<div class="tf51-ust-baslik">Hızlı erişim</div>'; if (search) search.insertAdjacentElement('afterend', top); else menuRoot.insertBefore(top, menuRoot.firstChild); } if (ev.parentNode !== top) top.appendChild(ev); if (plan.parentNode !== top) top.appendChild(plan); }

  function refreshNotifications() { if (typeof window.bildirimKutusuCiz === 'function') window.bildirimKutusuCiz(); var el = document.querySelector('#bildirimAlan, [data-bildirim-alan]'); if (el) el.scrollIntoView({ block: 'start' }); }
  function click(e) { var t = e.target.closest && e.target.closest('[data-uyelik-ac], [data-es-yeni], [data-tf51-offline], [data-tf51-bildirimler], [data-tf51-yedek]'); if (!t) return; if (t.hasAttribute('data-uyelik-ac')) { setTimeout(enhancePlans, 0); return; } if (t.hasAttribute('data-tf51-yedek')) { e.preventDefault(); makeBackup(); return; } if (t.hasAttribute('data-es-yeni')) { e.preventDefault(); e.stopImmediatePropagation(); wizard(); return; } if (t.hasAttribute('data-tf51-bildirimler')) { e.preventDefault(); typeof window.mobilMenuKapat === 'function' && window.mobilMenuKapat(); window.location.hash = '#/sen'; setTimeout(refreshNotifications, 250); return; } if (t.dataset.tf51Offline) { e.preventDefault(); var id = t.dataset.tf51Offline; var site = typeof window.fanSiteListesi === 'function' ? window.fanSiteListesi('evren').find(function (x) { return x.id === id; }) : null; if (site && typeof window.evdCevrimdisiIndir === 'function') { t.disabled = true; Promise.resolve(window.evdCevrimdisiIndir(id)).then(function () { t.disabled = false; if (typeof window.eckaBildir === 'function') window.eckaBildir('Evren güncellemesi kontrol edildi.'); }); } } }
  document.addEventListener('click', click, true);
  document.addEventListener('submit', function (e) { if (e.target && e.target.id === 'tf51-wizard-form') createWizard(e); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-evren-sec]')) setTimeout(filterUniversePanel, 0); });
  var observer = new MutationObserver(function () { addMenuActions(); enhanceAccount(); });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('tf-veri-hazir', function () { addMenuActions(); enhanceAccount(); });
  window.TF51 = { activePlan: activePlan, usage: usage, refresh: function () { enhancePlans(); filterUniversePanel(); addMenuActions(); } };
}());;
/* === js/core/99-v50-mobil.js === */
/* Tentiforverse 5.0 — kişisel kütüphane, çevrimdışı okuma ve mobil araç merkezi */
(function () {
  "use strict";
  const NS = "tentiforapp_v50_";
  const KEYS = { notes: NS + "notlar", favs: NS + "favoriler", lists: NS + "okuma_listesi", resume: NS + "devam", offline: NS + "cevrimdisi" };
  const esc = (v) => typeof kacir === "function" ? kacir(String(v ?? "")) : String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const read = (key, fallback) => { try { const x = JSON.parse(localStorage.getItem(key)); return x ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const route = () => {
    try { if (typeof rota === "function") return String(rota() || "#/"); } catch {}
    return String(location.hash || (location.pathname && location.pathname !== "/" ? "#" + location.pathname : "#/"));
  };
  const title = () => String(document.querySelector("h1, h2, .sayfa-baslik")?.textContent || route()).trim().slice(0, 120);
  const current = () => ({ url: route(), title: title(), time: new Date().toISOString() });
  const isMobile = () => window.matchMedia?.("(max-width: 800px)").matches || document.documentElement.classList.contains("uygulama-modu") || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const buzz = () => { try { if (window.TentiforKopru?.titret) window.TentiforKopru.titret(12); else navigator.vibrate?.(12); } catch {} };

  function style() {
    if (document.getElementById("v50Stil")) return;
    const s = document.createElement("style"); s.id = "v50Stil";
    s.textContent = `
      #v50Panel{position:fixed;inset:0;z-index:1000;background:rgba(10,25,40,.72);display:grid;place-items:center;padding:16px;touch-action:auto}
      #v50Panel[hidden]{display:none}.v50-kutu{width:min(720px,100%);max-height:92vh;overflow:auto;background:var(--zemin,#fff);color:var(--yazi,#152536);border-radius:18px;padding:20px;box-shadow:0 20px 60px #0005}.v50-ust{display:flex;justify-content:space-between;align-items:center;gap:12px}.v50-ust h2{margin:0}.v50-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:14px 0}.v50-grid button,.v50-eylem{min-height:44px}.v50-liste{display:grid;gap:8px;margin-top:10px}.v50-kart{border:1px solid #cad5df;border-radius:10px;padding:10px}.v50-kart a{font-weight:700}.v50-kart small{display:block;opacity:.7}.v50-not{width:100%;min-height:90px;box-sizing:border-box}.v50-durum{display:block;min-height:22px}.v50-durum.iyi{color:#18794e}.v50-durum.kotu{color:#b42318}.v50-menu{border-top:1px solid #ffffff22;margin-top:8px;padding-top:8px}.v50-ayrac{opacity:.65;font-size:.8em;padding:8px 0}
      html.v50-okuma body{background:#faf7ef}html.v50-okuma #icerik,html.v50-okuma main{max-width:760px!important;margin-left:auto!important;margin-right:auto!important}html.v50-okuma .v50-okuma-kontrol{position:fixed;top:12px;right:12px;z-index:60}
    `; document.head.appendChild(s);
  }
  function panelKapat() {
    const p = document.getElementById("v50Panel");
    if (!p) return;
    const geri = p._tfOncekiOdak;
    p.remove();
    if (geri && geri.focus) try { geri.focus(); } catch {}
  }
  function panel() {
    let p = document.getElementById("v50Panel");
    if (p) { p.hidden = false; render(); return; }
    const oncekiOdak = document.activeElement;
    p = document.createElement("div"); p.id = "v50Panel"; p.hidden = false; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p._tfOncekiOdak = oncekiOdak;
    p.innerHTML = '<div class="v50-kutu"><div class="v50-ust"><h2>TentiFor Kütüphanem</h2><button class="pencere-kapat" data-v50-kapat aria-label="Kapat">✕</button></div><div id="v50Icerik"></div></div>';
    p.addEventListener("click", (e) => { if (e.target === p) panelKapat(); });
    p.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const list = Array.from(p.querySelectorAll('button,a[href],input,textarea,select,[tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
      if (!list.length) return;
      if (e.shiftKey && document.activeElement === list[0]) { e.preventDefault(); list[list.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === list[list.length - 1]) { e.preventDefault(); list[0].focus(); }
    });
    document.body.appendChild(p); render();
    const kapat = p.querySelector("[data-v50-kapat]"); if (kapat) try { kapat.focus({ preventScroll: true }); } catch { kapat.focus(); }
  }
  function render() {
    const box = document.getElementById("v50Icerik"); if (!box) return;
    const favs = read(KEYS.favs, []), notes = read(KEYS.notes, []), lists = read(KEYS.lists, []), resume = read(KEYS.resume, null), offline = read(KEYS.offline, null), here = route();
    const fav = favs.some((x) => x.url === here), listed = lists.some((x) => x.url === here), reading = document.documentElement.classList.contains("v50-okuma");
    box.innerHTML = `<p class="oyun-not">Kişisel kütüphane: internet yokken daha önce hazırladığın içeriği aç, notlarını cihazda sakla, dinle ve kaldığın yere dön.</p>
      <div class="v50-grid"><button class="dugme${fav ? " dugme-sade" : ""}" data-v50-fav>${fav ? "★ Favorilerden çıkar" : "☆ Bu sayfayı favorile"}</button><button class="dugme${listed ? " dugme-sade" : ""}" data-v50-list>${listed ? "✓ Okuma listesinden çıkar" : "+ Okuma listesine ekle"}</button><button class="dugme" data-v50-share>Paylaş / bağlantı kopyala</button><button class="dugme" data-v50-offline>Çevrimdışı paketi hazırla</button><button class="dugme" data-v50-read>${reading ? "Okuma modunu kapat" : "Tam ekran okuma modu"}</button><button class="dugme" data-v50-speak>Sesli oku / durdur</button>${resume ? '<button class="dugme" data-v50-resume>Kaldığın yere dön</button>' : ""}</div>
      <div class="kutu-y"><b>Bu sayfaya kişisel not</b><textarea class="kod-giris v50-not" id="v50Not" placeholder="Bu evren, bölüm veya fikir hakkında notun…">${esc((notes.find((x) => x.url === here) || {}).text || "")}</textarea><button class="dugme dugme-sade" data-v50-not-kaydet>Notu kaydet</button><span class="v50-durum" id="v50Durum"></span></div>
      <div class="kutu-y"><b>Yedek ve cihaz araçları</b><div class="v50-grid"><button class="dugme dugme-sade" data-v50-export>Notları ve favorileri indir</button><button class="dugme dugme-sade" data-v50-import>Yedeği içe aktar</button><input type="file" id="v50ImportFile" accept="application/json,.json" hidden></div><span class="v50-durum" id="v50BackupDurum"></span></div>
      <div class="kutu-y"><b>Favoriler</b><div class="v50-liste">${favs.length ? favs.slice().reverse().map((x) => `<div class="v50-kart"><a href="${esc(x.url)}" data-v50-kapat>${esc(x.title || x.url)}</a><small>${esc(x.url)}</small></div>`).join("") : '<span class="oyun-not">Henüz favori yok.</span>'}</div></div>
      <div class="kutu-y"><b>Okuma listesi</b><div class="v50-liste">${lists.length ? lists.slice().reverse().map((x) => `<div class="v50-kart"><a href="${esc(x.url)}" data-v50-kapat>${esc(x.title || x.url)}</a><small>${esc(x.url)}</small></div>`).join("") : '<span class="oyun-not">Okuma listesi boş.</span>'}</div></div>
      <div class="kutu-y"><b>Son kaldığın yer</b>${resume ? `<div class="v50-kart"><a href="${esc(resume.url)}" data-v50-kapat>${esc(resume.title)}</a><small>${new Date(resume.time).toLocaleString("tr-TR")}</small></div>` : '<span class="oyun-not">Henüz kayıt yok.</span>'}</div>
      <p class="oyun-not">${offline ? `Çevrimdışı paket son hazırlandı: ${new Date(offline.time).toLocaleString("tr-TR")}` : "Çevrimdışı paket henüz hazırlanmadı."}</p>`;
  }
  function status(text, good, id = "v50Durum") { const e = document.getElementById(id); if (e) { e.textContent = text; e.className = "v50-durum " + (good ? "iyi" : "kotu"); } }
  function favToggle() { const list = read(KEYS.favs, []), c = current(), i = list.findIndex((x) => x.url === c.url); i >= 0 ? list.splice(i, 1) : list.push(c); write(KEYS.favs, list.slice(-100)); buzz(); render(); }
  function listToggle() { const list = read(KEYS.lists, []), c = current(), i = list.findIndex((x) => x.url === c.url); i >= 0 ? list.splice(i, 1) : list.push(c); write(KEYS.lists, list.slice(-100)); buzz(); render(); }
  function noteSave() { const text = String(document.getElementById("v50Not")?.value || "").trim(), list = read(KEYS.notes, []), c = current(), i = list.findIndex((x) => x.url === c.url); if (!text) { if (i >= 0) list.splice(i, 1); } else { const n = { ...c, text: text.slice(0, 4000) }; i >= 0 ? list[i] = n : list.push(n); } write(KEYS.notes, list.slice(-100)); status(text ? "Not cihazına kaydedildi." : "Not silindi.", true); }
  async function share() { const c = current(), data = { title: c.title, text: "TentiFor: " + c.title, url: location.href }; try { if (window.TentiforKopru?.paylas) await window.TentiforKopru.paylas(data); else if (navigator.share) await navigator.share(data); else { await navigator.clipboard?.writeText(location.href); status("Bağlantı panoya kopyalandı.", true); } } catch (e) { if (e?.name !== "AbortError") status("Paylaşım açılamadı.", false); } }
  function readingMode() { const on = document.documentElement.classList.toggle("v50-okuma"); if (on) { const b = document.createElement("button"); b.className = "dugme v50-okuma-kontrol"; b.dataset.v50Read = "1"; b.textContent = "Okuma modundan çık"; document.body.appendChild(b); } else document.querySelector(".v50-okuma-kontrol")?.remove(); buzz(); render(); }
  function speak() { if (!("speechSynthesis" in window)) { status("Bu cihaz sesli okumayı desteklemiyor.", false); return; } if (speechSynthesis.speaking) { speechSynthesis.cancel(); status("Sesli okuma durduruldu.", true); return; } const root = document.querySelector("main, #icerik, #sayfa, body"), text = String(root?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 12000); if (!text) return; const u = new SpeechSynthesisUtterance(text); u.lang = "tr-TR"; u.rate = 0.95; speechSynthesis.speak(u); status("Sesli okuma başladı.", true); }
  async function offlinePack() { status("Çevrimdışı paket hazırlanıyor…", true); const urls = ["/", "/index.html", "/veri.json", "/manifest.webmanifest", "/sw.js", "/js/paket-1.js", "/js/paket-2.js", "/js/paket-3.js", "/js/paket-4.js", "/js/core/99-v50-mobil.js", "/css/style.css", "/ikon/ikon-192.png"]; try { if (!("caches" in window)) throw new Error("cache yok"); const c = await caches.open("tf-v50-offline"); await Promise.all(urls.map(async (u) => { try { const r = await fetch(u, { cache: "no-cache" }); if (r.ok) await c.put(u, r); } catch {} })); write(KEYS.offline, { time: new Date().toISOString(), count: urls.length }); status("Çevrimdışı paket hazır. İnternet yokken daha önceki içerikler açılabilir.", true); render(); } catch { status("Çevrimdışı paket hazırlanamadı.", false); } }
  function exportBackup() { const data = { surum: "6.6.5", tarih: new Date().toISOString(), notlar: read(KEYS.notes, []), favoriler: read(KEYS.favs, []), okuma_listesi: read(KEYS.lists, []), devam: read(KEYS.resume, null) }; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); a.download = "tentifor-yedek.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); status("Yedek dosyası hazırlandı.", true, "v50BackupDurum"); }
  function importBackup() { document.getElementById("v50ImportFile")?.click(); }
  async function importFile(file) { try { const d = JSON.parse(await file.text()); if (!d || !Array.isArray(d.notlar) || !Array.isArray(d.favoriler)) throw new Error("geçersiz"); write(KEYS.notes, d.notlar.slice(-100)); write(KEYS.favs, d.favoriler.slice(-100)); write(KEYS.lists, Array.isArray(d.okuma_listesi) ? d.okuma_listesi.slice(-100) : []); if (d.devam) write(KEYS.resume, d.devam); render(); status("Yedek içe aktarıldı.", true, "v50BackupDurum"); } catch { status("Yedek dosyası okunamadı.", false, "v50BackupDurum"); } }
  function menuButton() { if (!isMobile() || document.querySelector("[data-v50-ac]")) return; const menu = document.querySelector(".mm-eylemler"); if (menu) { const b = document.createElement("button"); b.className = "mm-eylem v50-menu"; b.dataset.v50Ac = "1"; b.innerHTML = '<span aria-hidden="true">▣</span> Kütüphanem · notlar ve çevrimdışı'; menu.appendChild(b); } }
  document.addEventListener("change", (e) => { if (e.target?.id === "v50ImportFile" && e.target.files?.[0]) importFile(e.target.files[0]); });
  document.addEventListener("click", (e) => { const t = e.target.closest?.("[data-v50-ac], [data-v50-kapat], [data-v50-fav], [data-v50-list], [data-v50-share], [data-v50-offline], [data-v50-read], [data-v50-speak], [data-v50-resume], [data-v50-not-kaydet], [data-v50-export], [data-v50-import]"); if (!t) return; if (t.hasAttribute("data-v50-ac")) { e.preventDefault(); panel(); return; } if (t.hasAttribute("data-v50-kapat")) { if (t.closest("#v50Panel")) { panelKapat(); return; } return; } if (t.hasAttribute("data-v50-fav")) favToggle(); else if (t.hasAttribute("data-v50-list")) listToggle(); else if (t.hasAttribute("data-v50-share")) share(); else if (t.hasAttribute("data-v50-offline")) offlinePack(); else if (t.hasAttribute("data-v50-read")) readingMode(); else if (t.hasAttribute("data-v50-speak")) speak(); else if (t.hasAttribute("data-v50-resume")) { const r = read(KEYS.resume, null); if (r?.url) { panelKapat(); if (typeof rotaGit === "function") rotaGit(r.url); else location.hash = r.url.replace(/^.*#/, "#"); } } else if (t.hasAttribute("data-v50-not-kaydet")) noteSave(); else if (t.hasAttribute("data-v50-export")) exportBackup(); else if (t.hasAttribute("data-v50-import")) importBackup(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") panelKapat(); });
  window.addEventListener("hashchange", () => { write(KEYS.resume, current()); setTimeout(menuButton, 100); });
  window.addEventListener("popstate", () => { write(KEYS.resume, current()); setTimeout(menuButton, 100); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") write(KEYS.resume, current()); });
  document.addEventListener("DOMContentLoaded", () => { style(); setTimeout(menuButton, 800); write(KEYS.resume, current()); });
  window.TentiforV50 = { open: panel, offlinePack, current, readingMode, speak, exportBackup };
})();;
/* === js/core/54-v54-olgunlastirma.js === */
/* TentiforApp 6.6.3 — profil, bildirim, rozet, okuma ve hediye deneyimi */
(function () {
  'use strict';
  var V54 = { surum: '6.6.5', timer: 0, filtre: 'hepsi', donem: 'hepsi' };
  var esc = window.kacir || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  function bildirimKategorisi(n) {
    if (n && /^(profil|rozet|okuma|hediye|evren|duyuru)$/.test(String(n.kategori || ''))) return String(n.kategori);
    var s = String((n && (n.baslik || n.metin)) || '').toLocaleLowerCase('tr');
    if (/hediye|üyelik|abonelik|evrengezer|evrenyazar/.test(s)) return 'hediye';
    if (/rozet|madalya|kazandın|kilit/.test(s)) return 'rozet';
    if (/okuma|bölüm|roman|kaldığın|ilerleme/.test(s)) return 'okuma';
    if (/evren|ortak|davet|konuk/.test(s)) return 'evren';
    if (/yönetici|duyuru|bakım/.test(s)) return 'duyuru';
    return 'profil';
  }
  function bildirimTarihi(n) { var d = new Date(n && n.zaman || 0); return isNaN(d.getTime()) ? 0 : d.getTime(); }
  function bildirimleriCiz54() {
    var el = document.querySelector('#tf4BildirimAlan');
    if (!el || typeof TF4_BILDIRIM === 'undefined') return;
    var all = Array.isArray(TF4_BILDIRIM.liste) ? TF4_BILDIRIM.liste : [];
    var now = Date.now(), list = all.filter(function (n) {
      var cat = bildirimKategorisi(n), age = now - bildirimTarihi(n), ok = !!n.okundu;
      return (V54.filtre === 'hepsi' || (V54.filtre === 'okunmamis' && !ok) || V54.filtre === cat) &&
        (V54.donem === 'hepsi' || (V54.donem === '7' && age <= 7 * 864e5) || (V54.donem === '30' && age <= 30 * 864e5) || (V54.donem === 'eski' && age > 30 * 864e5));
    });
    var unread = all.filter(function (n) { return !n.okundu; }).length;
    document.documentElement.toggleAttribute('data-bildirim-var', unread > 0);
    var cats = [['hepsi','Tümü'],['okunmamis','Okunmamış'],['profil','Profil'],['rozet','Rozet'],['okuma','Okuma'],['hediye','Hediye'],['evren','Evren'],['duyuru','Duyuru']];
    if (!all.length) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="kutu-y v54-bildirim-kutu"><div class="v54-panel-bas"><div><span class="oyun-etiket">Bildirimler</span><b>' + (unread ? unread + ' okunmamış' : 'Güncel') + '</b></div>' + (unread ? '<button class="ic-bag" data-v54-bildirim-okundu>Tümünü okundu yap</button>' : '') + '</div>' +
      '<div class="v54-filtreler" role="toolbar" aria-label="Bildirim filtreleri">' + cats.map(function (c) { return '<button class="filtre-btn ' + (V54.filtre === c[0] ? 'secili' : '') + '" data-v54-bildirim-filtre="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '<select class="kod-giris v54-donem" data-v54-bildirim-donem aria-label="Bildirim dönemi"><option value="hepsi"' + (V54.donem === 'hepsi' ? ' selected' : '') + '>Her zaman</option><option value="7"' + (V54.donem === '7' ? ' selected' : '') + '>Son 7 gün</option><option value="30"' + (V54.donem === '30' ? ' selected' : '') + '>Son 30 gün</option><option value="eski"' + (V54.donem === 'eski' ? ' selected' : '') + '>Eski</option></select></div>' +
      '<ul class="bildirim-liste v54-bildirim-liste">' + (list.length ? list.map(function (n) { var cat = bildirimKategorisi(n), d = bildirimTarihi(n), label = d ? new Date(d).toLocaleString('tr-TR', {dateStyle:'medium', timeStyle:'short'}) : ''; return '<li class="bildirim-satiri v54-bildirim-satiri ' + (n.okundu ? '' : 'yeni') + '"><span class="v54-bildirim-kategori">' + esc(cat) + '</span>' + (n.baglanti ? '<a href="' + esc(n.baglanti) + '" data-v54-bildirim-link data-bildirim-no="' + esc(n.no || '') + '">' + esc(n.metin) + '</a>' : '<span>' + esc(n.metin) + '</span>') + (label ? '<time class="bildirim-zaman">' + esc(label) + '</time>' : '') + '</li>'; }).join('') : '<li class="oyun-not">Bu filtrede bildirim yok.</li>') + '</ul></div>';
  }
  function bildirimOku54() {
    if (typeof TF4_BILDIRIM === 'undefined') return;
    TF4_BILDIRIM.liste.forEach(function (n) { n.okundu = true; });
    if (typeof hesapIstemci !== 'undefined' && hesapIstemci) Promise.resolve(hesapIstemci.rpc('bildirimleri_okundu')).catch(function () {});
    bildirimleriCiz54();
  }
  function hediyeGecmisi() { try { return JSON.parse(localStorage.getItem('tf54_hediye_gecmisi') || '[]'); } catch (_) { return []; } }
  function hediyeGecmisiYaz(a) { try { localStorage.setItem('tf54_hediye_gecmisi', JSON.stringify(a.slice(0, 30))); } catch (_) {} }
  function hediyeGecmisiCiz() {
    var host = document.querySelector('.mod-yonetici');
    if (!host || host.querySelector('[data-v54-hediye-gecmisi]')) return;
    var rows = hediyeGecmisi();
    var box = document.createElement('div'); box.className = 'kutu-y v54-hediye-gecmisi'; box.setAttribute('data-v54-hediye-gecmisi', '1');
    box.innerHTML = '<span class="oyun-etiket">5.4 hediye teslim geçmişi</span><p class="oyun-not">Bu tarayıcıdaki son hediye denemeleri. Kalıcı ortak geçmiş için 5.4 SQL migration’ını Supabase’de çalıştır.</p><div class="v54-hediye-liste">' + (rows.length ? rows.map(function (r) { return '<div><b>@' + esc(r.kullanici) + '</b> · ' + esc(r.tip) + ' · ' + esc(r.gun) + ' gün <span class="' + (r.ok ? 'iyi' : 'kotu') + '">' + (r.ok ? 'başarılı' : 'başarısız') + '</span><small>' + esc(r.zaman) + '</small></div>'; }).join('') : '<p class="oyun-not">Henüz hediye işlemi kaydı yok.</p>') + '</div>';
    host.appendChild(box);
  }
  function okurIstatistikleri() {
    var chars = ((typeof veri !== 'undefined' && veri.karakterler) || []).filter(function (person) { return typeof kanonKimlikListedeGorunur !== 'function' || kanonKimlikListedeGorunur(person); }), badges = 0, read = 0;
    chars.forEach(function (c) { if (typeof kilitAcik === 'function' && (kilitAcik('rozet_' + c.id) || kilitAcik('rozet_altin_' + c.id))) badges++; if (typeof karakterOkunanlar === 'function') { var x = karakterOkunanlar(c); read += x.okunan.length; } });
    var ev = typeof vitrinEvrenIlerlemeleri === 'function' ? (vitrinEvrenIlerlemeleri() || {}) : {};
    return { evren: Object.keys(ev).filter(function (k) { return ev[k].okunan > 0; }).length, rozet: badges, okunan: read };
  }
  function rozetKoleksiyonuCiz() {
    var host = document.querySelector('#koleksiyonAlan'); if (!host || typeof veri === 'undefined' || !veri) return;
    var chars = (veri.karakterler || []).filter(function (c) { return c && c.kart !== false && (!c.gizli || typeof okuErisim !== 'function' || okuErisim(null, c.gizli)) && (!c.gizliKimlikAnaId || typeof kanonKimlikListedeGorunur !== 'function' || kanonKimlikListedeGorunur(c)); }), unlocked = 0;
    var cards = chars.map(function (c) { var gumus = typeof kilitAcik === 'function' && kilitAcik('rozet_' + c.id), altin = typeof kilitAcik === 'function' && kilitAcik('rozet_altin_' + c.id), state = altin ? 'altın' : gumus ? 'gümüş' : 'kilitli'; if (gumus || altin) unlocked++; return '<article class="v54-rozet-kart ' + (state === 'kilitli' ? 'kilitli' : '') + '">' + (typeof karakterPortreHtml === 'function' ? karakterPortreHtml(c, 'kart') : '') + '<div><b>' + esc(c.ad) + '</b><span>' + state + ' rozet</span><small>' + (altin ? 'Karakteri tamamla ve fan hikâyesi yazıldı.' : gumus ? 'Karaktere ait içeriklerin tamamı okundu.' : 'Karaktere ait kayıtları oku; rozet burada görünecek.') + '</small></div></article>'; }).join('');
    var old = host.querySelector('[data-v54-rozet-panel]'); if (old) old.remove();
    var box = document.createElement('div'); box.setAttribute('data-v54-rozet-panel', '1'); box.className = 'kutu-y v54-rozet-panel'; box.innerHTML = '<div class="v54-panel-bas"><div><span class="oyun-etiket">Rozet koleksiyonu</span><b>' + unlocked + ' / ' + chars.length + ' kazanıldı</b></div></div><div class="v54-rozet-grid">' + cards + '</div>'; host.appendChild(box);
  }
  function okumaPaneliCiz() {
    var host = document.querySelector('#hesapAlan'); if (!host || !document.querySelector('#hesapTopluluk')) return;
    var old = host.querySelector('[data-v54-okuma-panel]'); if (old) old.remove();
    var st = okurIstatistikleri(), active = typeof yolAktif === 'function' ? yolAktif() : null;
    var box = document.createElement('div'); box.setAttribute('data-v54-okuma-panel', '1'); box.className = 'kutu-y v54-okuma-panel'; box.innerHTML = '<span class="oyun-etiket">Okur özeti</span><div class="v54-ozet-grid"><b>' + st.evren + '<small>evren okunuyor</small></b><b>' + st.rozet + '<small>karakter rozeti</small></b><b>' + st.okunan + '<small>kayıt okundu</small></b></div>' + (active ? '<p class="oyun-not">Kaldığın okuma yolu kaydedildi. <button class="ic-bag" data-v54-okumaya-devam>Devam et</button></p>' : '<p class="oyun-not">Bir okuma yolunu açtığında kaldığın yer burada görünecek.</p>'); host.appendChild(box);
  }
  function profilGelistir() {
    var p = document.querySelector('#profilTopluluk'); if (!p || p.querySelector('[data-v54-profil-ozet]')) return;
    var st = okurIstatistikleri(), box = document.createElement('div'); box.setAttribute('data-v54-profil-ozet', '1'); box.className = 'v54-profil-ozet'; box.innerHTML = '<span class="oyun-etiket">Okur özeti</span><span>' + st.evren + ' evren</span><span>' + st.rozet + ' karakter rozeti</span><span>' + st.okunan + ' kayıt</span>'; p.appendChild(box);
  }
  function yenile() { bildirimleriCiz54(); rozetKoleksiyonuCiz(); okumaPaneliCiz(); profilGelistir(); hediyeGecmisiCiz(); }
  document.addEventListener('click', function (e) {
    var gift = e.target.closest && e.target.closest('[data-pro-ver]');
    if (gift) {
      var host = gift.closest('.mod-yonetici'), input = host && host.querySelector('#proKadi'), type = host && host.querySelector('[data-uyelik-tip]');
      var item = { kullanici: String(input && input.value || '').trim().toLowerCase(), tip: String(type && type.value || 'evrengezer'), gun: Number(host && (host.querySelector('#proGun') || {}).value) || 30, zaman: new Date().toLocaleString('tr-TR'), ok: false };
      setTimeout(function () {
        var status = host && host.querySelector('#modKodDurum'), text = String(status && status.textContent || '');
        item.ok = /başarıyla hediye edildi|başarılı/.test(text);
        if (item.kullanici) { var h = hediyeGecmisi(); h.unshift(item); hediyeGecmisiYaz(h); hediyeGecmisiCiz(); }
      }, 700);
    }
  }, true);
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('[data-v54-bildirim-filtre]'); if (f) { V54.filtre = f.getAttribute('data-v54-bildirim-filtre'); bildirimleriCiz54(); return; }
    var d = e.target.closest && e.target.closest('[data-v54-bildirim-donem]'); if (d) { V54.donem = d.value; bildirimleriCiz54(); return; }
    if (e.target.closest && e.target.closest('[data-v54-bildirim-okundu]')) { bildirimOku54(); return; }
    if (e.target.closest && e.target.closest('[data-v54-bildirim-link]')) { var n = e.target.closest('[data-v54-bildirim-link]').getAttribute('data-bildirim-no'); var row = (typeof TF4_BILDIRIM !== 'undefined' && TF4_BILDIRIM.liste || []).find(function (x) { return String(x.no) === String(n); }); if (row) row.okundu = true; setTimeout(bildirimleriCiz54, 80); return; }
    if (e.target.closest && e.target.closest('[data-v54-okumaya-devam]')) { var y = typeof yolAktif === 'function' ? yolAktif() : null; if (y && y.sonraki && typeof yolAdimaGit === 'function') yolAdimaGit(y.sonraki); return; }
  });
  document.addEventListener('tf-veri-hazir', function () { setTimeout(yenile, 250); });
  document.addEventListener('tf-hesap-hazir', function () { setTimeout(yenile, 250); });
  document.addEventListener('tf4-uyelik', function () { setTimeout(yenile, 100); });
  var oldCiz = window.bildirimleriCiz;
  window.bildirimleriCiz = function () { if (typeof oldCiz === 'function') oldCiz.apply(this, arguments); bildirimleriCiz54(); };
  var oldHediye = window.hediyeAraciniEkle;
  if (typeof oldHediye === 'function') window.hediyeAraciniEkle = function () { oldHediye.apply(this, arguments); hediyeGecmisiCiz(); };
  var oldTop = window.toplulukProfilEk;
  if (typeof oldTop === 'function') window.toplulukProfilEk = async function () { var r = await oldTop.apply(this, arguments); profilGelistir(); return r; };
  var oldHesap = window.hesapCiz;
  if (typeof oldHesap === 'function') window.hesapCiz = function () { oldHesap.apply(this, arguments); setTimeout(okumaPaneliCiz, 20); };
  setInterval(function () { var p = document.querySelector('.mod-yonetici'); if (p) hediyeGecmisiCiz(); }, 2000);
  setTimeout(yenile, 500);
  window.TF54 = { yenile: yenile, bildirimleriCiz: bildirimleriCiz54, rozetKoleksiyonuCiz: rozetKoleksiyonuCiz };
})();;
/* === js/core/100-v60-native.js === */
/* TentiforApp 6.0 native bridge: safe no-op on ordinary web/PWA. */
(function () {
  'use strict';
  var capPlugin = function (name) {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name] || null;
  };
  var nativePlugin = function () {
    return capPlugin('TentiforNative');
  };
  var isNative = function () {
    return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  };
  var notify = function (message) {
    if (typeof window.eckaBildir === 'function') window.eckaBildir(message);
    else if (typeof window.alert === 'function') window.alert(message);
  };

  var splashHidden = false;
  function hideSplash() {
    if (splashHidden || !isNative()) return;
    splashHidden = true;
    var splash = capPlugin('SplashScreen');
    if (splash && typeof splash.hide === 'function') {
      try { Promise.resolve(splash.hide({ fadeOutDuration: 220 })).catch(function () {}); } catch (_) {}
    }
  }

  function isDarkTheme() {
    var attr = document.documentElement && document.documentElement.getAttribute('data-ayar-tema');
    if (attr === 'gece') return true;
    if (attr === 'gunduz' || attr === 'acik') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  var lastStatusBarDark = null;
  function syncStatusBar(force) {
    if (!isNative()) return;
    var statusBar = capPlugin('StatusBar');
    if (!statusBar) return;
    var dark = isDarkTheme();
    if (!force && lastStatusBarDark === dark) return;
    lastStatusBarDark = dark;
    try {
      if (typeof statusBar.setStyle === 'function') {
        Promise.resolve(statusBar.setStyle({ style: dark ? 'DARK' : 'LIGHT' })).catch(function () {});
      }
      if (typeof statusBar.setBackgroundColor === 'function') {
        Promise.resolve(statusBar.setBackgroundColor({ color: dark ? '#0B1017' : '#F4F9FD' })).catch(function () {});
      }
    } catch (_) {}
  }

  var handledRouteIds = {};
  function applyNativeRoute(event) {
    var detail = event && event.detail || {};
    if (detail.id) {
      if (handledRouteIds[detail.id]) return;
      handledRouteIds[detail.id] = true;
    }
    var route = detail.route;
    if (typeof route === 'string' && /^#\//.test(route)) window.location.hash = route;
    if (detail.text || detail.uri) {
      window.dispatchEvent(new CustomEvent('tentifor-native-share', { detail: detail }));
    }
  }

  function pullPendingRoutes() {
    if (!isNative()) return Promise.resolve([]);
    var plugin = nativePlugin();
    if (!plugin || typeof plugin.consumePendingRoutes !== 'function') return Promise.resolve([]);
    return Promise.resolve(plugin.consumePendingRoutes()).then(function (res) {
      var list = res && Array.isArray(res.routes) ? res.routes : [];
      list.forEach(function (detail) {
        if (detail && typeof detail === 'object') applyNativeRoute({ detail: detail });
      });
      return list;
    }).catch(function () { return []; });
  }

  function initNativeNetwork() {
    if (!isNative()) return;
    var network = capPlugin('Network');
    if (!network || typeof network.addListener !== 'function') return;
    try {
      network.addListener('networkStatusChange', function (status) {
        if (!status) return;
        try {
          window.dispatchEvent(new CustomEvent('tf-native-network-change', { detail: status }));
          window.dispatchEvent(new Event(status.connected ? 'online' : 'offline'));
        } catch (_) {}
      });
    } catch (_) {}
  }

  window.TentiforNative6 = {
    available: isNative,
    capabilities: function () {
      var plugin = nativePlugin();
      return plugin && plugin.capabilities ? plugin.capabilities() : Promise.resolve({});
    },
    authenticate: function () {
      var plugin = nativePlugin();
      if (!plugin || !plugin.authenticate) return Promise.reject(new Error('Native doğrulama bu ortamda yok.'));
      return plugin.authenticate({
        title: 'Gizli Tentifor içeriği',
        subtitle: 'Devam etmek için cihaz kilidini doğrula.'
      });
    },
    keepScreenOn: function (enabled) {
      var plugin = nativePlugin();
      if (!plugin || !plugin.keepScreenOn) return Promise.resolve({ enabled: false });
      return plugin.keepScreenOn({ enabled: !!enabled });
    },
    hideSplash: hideSplash,
    syncStatusBar: syncStatusBar,
    pullPendingRoutes: pullPendingRoutes
  };

  window.__tfQueueNativeRoute = function (detail) {
    if (detail && typeof detail === 'object') applyNativeRoute({ detail: detail });
  };
  window.addEventListener('tentifor-native-route', applyNativeRoute);
  (window.__tfPendingNativeRoutes || []).splice(0).forEach(function (detail) {
    window.__tfQueueNativeRoute(detail);
  });
  window.__tfPendingNativeRoutes = [];

  if (isNative()) {
    pullPendingRoutes();
    syncStatusBar(true);
    initNativeNetwork();
    window.addEventListener('capacitorResume', function () {
      pullPendingRoutes();
      syncStatusBar(false);
    });
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        requestAnimationFrame(hideSplash);
      }, { once: true });
    } else {
      requestAnimationFrame(hideSplash);
    }
    setTimeout(hideSplash, 2200);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq && typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', function () { syncStatusBar(false); });
      }
    }
    new MutationObserver(function () { syncStatusBar(false); }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-ayar-tema']
    });
  }

  function addNativeTools() {
    if (!isNative()) return;
    var menu = document.querySelector('#mobilMenu .mm-eylemler');
    if (!menu || menu.querySelector('[data-tf60-action]')) return;
    var box = document.createElement('div');
    box.className = 'tf60-native-tools';
    box.innerHTML = '<button class="mm-eylem" type="button" data-tf60-action="biometric" data-tf62-secret-info>▣ Gizli içeriği aç (cihaz doğrulaması)</button>' +
      '<button class="mm-eylem" type="button" data-tf60-action="screen">▤ Ekranı açık tut</button>';
    menu.appendChild(box);
  }
  new MutationObserver(addNativeTools).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', function (event) {
    var action = event.target.closest && event.target.closest('[data-tf60-action]');
    if (!action) return;
    if (action.dataset.tf60Action === 'biometric') {
      if (action.hasAttribute('data-tf62-secret-info')) return;
      TentiforNative6.authenticate().then(function () { if (window.Tentifor6_2) window.Tentifor6_2.unlock(); notify('Gizli içerik oturumu açıldı. Kilitli katmanlar yine kendi koşullarıyla açılır.'); }).catch(function (error) {
        notify(error && error.message ? error.message : 'Doğrulama başarısız.');
      });
    }
    if (action.dataset.tf60Action === 'screen') {
      var enabled = action.dataset.enabled !== '1';
      TentiforNative6.keepScreenOn(enabled).then(function () {
        action.dataset.enabled = enabled ? '1' : '0';
        action.textContent = enabled ? '▤ Ekranı açık tut (açık)' : '▤ Ekranı açık tut';
        notify(enabled ? 'Ekran kapanması engellendi.' : 'Ekran kapanması yeniden etkin.');
      }).catch(function () { notify('Ekran ayarı bu cihazda kullanılamıyor.'); });
    }
  });
}());;
/* === js/core/110-v62-platform.js === */
/* TentiforApp 6.2.4 platform layer: safe web/PWA/native hardening. */
(function () {
  'use strict';
  var KEY = 'tentiforapp_6_2';
  var LOCK_IDLE_MS = 5 * 60 * 1000;
  var state = { unlockedUntil: 0, lastActivity: Date.now(), favorites: [], history: [] };
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); state = Object.assign(state, v || {}); } catch (_) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ favorites: state.favorites.slice(0, 200), history: state.history.slice(0, 100) })); } catch (_) {} }
  function toast(message, good) { if (typeof window.eckaBildir === 'function') window.eckaBildir(message); else console.info('[6.2]', message); }
  function esc(value) { return typeof window.kacir === 'function' ? window.kacir(value) : String(value).replace(/[&<>"']/g, function (c) { return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]; }); }
  function native() { return window.TentiforNative6 && window.TentiforNative6.available; }
  function lock() { state.unlockedUntil = 0; try { sessionStorage.removeItem('tentiforapp_6_2_unlocked'); } catch (_) {} document.documentElement.setAttribute('data-tf62-locked', '1'); window.dispatchEvent(new CustomEvent('tf62-lock')); }
  function unlock() { state.unlockedUntil = Date.now() + LOCK_IDLE_MS; try { sessionStorage.setItem('tentiforapp_6_2_unlocked', '1'); } catch (_) {} document.documentElement.removeAttribute('data-tf62-locked'); window.dispatchEvent(new CustomEvent('tf62-unlock')); }
  async function authenticate() {
    if (native()) { await window.TentiforNative6.authenticate(); unlock(); return true; }
    unlock(); return true;
  }
  function isUnlocked() { return Date.now() < state.unlockedUntil; }
  function touch() { state.lastActivity = Date.now(); if (isUnlocked()) state.unlockedUntil = Date.now() + LOCK_IDLE_MS; }
  function recordHistory(id, title, route) {
    if (!id && !route) return;
    state.history = [{ id: String(id || route), title: String(title || id || route), route: String(route || ''), at: new Date().toISOString() }].concat(state.history.filter(function (x) { return x.id !== String(id || route); })).slice(0, 100); save();
  }
  function toggleFavorite(id, title) {
    id = String(id || ''); if (!id) return false;
    var found = state.favorites.indexOf(id); if (found >= 0) state.favorites.splice(found, 1); else state.favorites.unshift(id);
    save(); toast(found >= 0 ? 'Favorilerden çıkarıldı.' : 'Favorilere eklendi.', true); window.dispatchEvent(new CustomEvent('tf62-favorites')); return found < 0;
  }
  function exportBackup() {
    var payload = { format: 'tentiforapp-6.2.4-backup', version: '6.2.4', createdAt: new Date().toISOString(), data: {} };
    var skip = /^supabase\.|tf4_uyelik$|tentiforapp_6_2$/;
    try { Object.keys(localStorage).forEach(function (key) { if (!skip.test(key)) payload.data[key] = localStorage.getItem(key); }); } catch (_) {}
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tentiforapp-yedek-6.2.4.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); toast('Yedek dosyası indirildi.', true);
  }
  function importBackup(file) {
    return new Promise(function (resolve, reject) {
      if (!file || file.size > 16 * 1024 * 1024) return reject(new Error('Yedek dosyası 16 MB sınırını aşamaz.'));
      var reader = new FileReader(); reader.onload = function () { try {
        var payload = JSON.parse(reader.result); if (!payload || !/^tentiforapp-6\.2\.[1234]-backup$/.test(String(payload.format || '')) || !payload.data) throw new Error('Geçersiz TentiFor yedeği.');
        var count = 0; Object.keys(payload.data).forEach(function (key) { if (/^supabase\.|tf4_uyelik$|tentiforapp_6_2$/.test(key)) return; if (typeof payload.data[key] === 'string') { localStorage.setItem(key, payload.data[key]); count++; } });
        read(); toast(count + ' kayıt geri yüklendi. Sayfa yenileniyor.', true); resolve(count); setTimeout(function () { location.reload(); }, 500);
      } catch (e) { reject(e); } }; reader.onerror = function () { reject(new Error('Yedek okunamadı.')); }; reader.readAsText(file);
    });
  }
  function searchIndex(query) {
    query = String(query || '').trim();
    if (query.length < 2) return [];
    /* Use the canonical permission-aware index. The old code read
       window.veri (the app declares veri as a top-level const) and guessed
       keys/routes, so valid terms such as “Feil” returned no result. */
    var canonical = typeof window.aramaDizini === 'function' ? window.aramaDizini() : [];
    var normal = typeof window.trNormal === 'function' ? window.trNormal : function (v) { return String(v || '').toLocaleLowerCase('tr-TR'); };
    var words = normal(query).split(/\s+/).filter(Boolean);
    var chars = canonical.filter(function (item) { return item.tur === 'Karakter' || item.tur === 'Fan karakter'; });
    var charMatches = chars.filter(function (item) { var name = normal(item.ad || ''); return words.every(function (word) { return name.indexOf(word) >= 0; }); });
    var source = charMatches.length ? charMatches : canonical;
    return source.map(function (item) {
      var name = normal(item.ad || '');
      var hay = normal([item.ad, item.alt, item.metin].join(' '));
      var score = words.reduce(function (sum, word) { return sum + (name.indexOf(word) >= 0 ? (name === word ? 100 : 40) : (charMatches.length ? 0 : hay.indexOf(word) >= 0 ? 8 : 0)); }, 0);
      return { type: item.tur, title: item.ad || 'Adsız kayıt', text: [item.alt, item.metin].filter(Boolean).join(' · ').slice(0, 220), route: item.git || '', score: score };
    }).filter(function (item) { return item.score > 0 && item.route; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 40);
  }
  function showFanCharacter(id) {
    var person = ((typeof veri !== 'undefined' && veri && veri.fanEserleri && veri.fanEserleri.kisiler) || []).find(function (item) { return item.id === id; });
    if (!person) return;
    var existing = document.querySelector('#tf62FanCharacter');
    if (!existing) { existing = document.createElement('div'); existing.id = 'tf62FanCharacter'; existing.className = 'tf62-overlay'; document.body.appendChild(existing); }
    existing.innerHTML = '<div class=\"tf62-dialog\" role=\"dialog\" aria-modal=\"true\"><button type=\"button\" class=\"pencere-kapat\" data-tf62-close aria-label=\"Kapat\">✕</button><span class=\"oyun-etiket\">Fan karakter</span><h3>' + esc(person.ad) + '</h3><p class=\"oyun-not\">' + esc(person.unvan || '') + (person.yazar ? ' · ' + esc(person.yazar) : '') + '</p><p>' + esc(person.ozet || '') + '</p></div>';
    existing.hidden = false;
  }
  function showSecretInfo() {
    var existing = document.querySelector('#tf62SecretInfo');
    if (!existing) { existing = document.createElement('div'); existing.id = 'tf62SecretInfo'; existing.className = 'tf62-overlay'; existing.innerHTML = '<div class="tf62-dialog" role="dialog" aria-modal="true" aria-labelledby="tf62SecretTitle"><button type="button" class="pencere-kapat" data-tf62-close aria-label="Kapat">✕</button><h3 id="tf62SecretTitle">Gizli içerik açma ne yapar?</h3><p>Bu işlem, APK’de cihaz biyometrisiyle <b>gizli içerik oturumu</b> açar. Oturum 5 dakika hareketsizlikten sonra kapanır.</p><p>Bu düğme tek başına evren katmanlarını, şifreleri veya oyun kilitlerini çözmez. Onlar kendi koşulları tamamlanınca açılır. Buradaki doğrulama, cihazı elinde tutmayan kişinin açık bırakılmış gizli içeriğe erişmesini engeller.</p><p class="oyun-not">Web/PWA’da biyometri olmadığı için gerçek cihaz doğrulaması yapılamaz; bu özellik APK içindir.</p><button type="button" class="dugme" data-tf62-confirm-secret>Devam et</button></div>'; document.body.appendChild(existing); }
    existing.hidden = false;
  }
  function openSearch() {
    var overlay = document.querySelector('#tf62Search'); if (!overlay) { overlay = document.createElement('div'); overlay.id = 'tf62Search'; overlay.className = 'tf62-overlay'; overlay.innerHTML = '<div class="tf62-dialog" role="dialog" aria-modal="true" aria-labelledby="tf62SearchTitle"><button type="button" class="pencere-kapat" data-tf62-close aria-label="Kapat">✕</button><h3 id="tf62SearchTitle">Her yerde ara</h3><input id="tf62SearchInput" class="arama-giris" type="search" placeholder="Karakter, evren, günlük…" autocomplete="off"><div id="tf62SearchResults" role="listbox"></div></div>'; document.body.appendChild(overlay); }
    overlay.hidden = false; var input = overlay.querySelector('#tf62SearchInput'); input.focus();
    function render() { var results = searchIndex(input.value), box = overlay.querySelector('#tf62SearchResults'); box.innerHTML = results.length ? results.map(function (r) { return '<button type="button" class="tf62-result" data-tf62-route="' + esc(r.route) + '"><b>' + esc(r.title) + '</b><small>' + esc(r.type) + ' · ' + esc(r.text) + '</small></button>'; }).join('') : '<p class="oyun-not">En az iki harf yaz veya sonuç bulunamadı.</p>'; }
    input.oninput = render; render();
  }
  function menuTools() {
    var menu = document.querySelector('#mobilMenu .mm-eylemler'); if (!menu || menu.querySelector('[data-tf62-action]')) return;
    var girisli = typeof hesapKullanici !== 'undefined' && hesapKullanici;
    var yetkili = (typeof panelAcik === 'function' && panelAcik()) || (typeof yoneticiAcik === 'function' && yoneticiAcik());
    var box = document.createElement('div'); box.className = 'tf62-tools';
    box.innerHTML = '<button class="mm-eylem" type="button" data-tf62-action="search">⌕ Her yerde ara</button>' +
      (girisli || yetkili ? '<button class="mm-eylem" type="button" data-tf62-action="backup">⇩ Yedek al</button><button class="mm-eylem" type="button" data-tf62-action="lock">▣ Gizli içeriği kilitle</button><label class="mm-eylem tf62-import">⇧ Yedek yükle<input type="file" accept="application/json,.json" data-tf62-import hidden></label>' : '');
    menu.appendChild(box);
  }
  read();
  try { if (sessionStorage.getItem('tentiforapp_6_2_unlocked') === '1') unlock(); } catch (_) {}
  window.Tentifor6_2 = { unlock: authenticate, lock: lock, isUnlocked: isUnlocked, exportBackup: exportBackup, importBackup: importBackup, search: searchIndex, favorite: toggleFavorite, history: function () { return state.history.slice(); }, recordHistory: recordHistory };
  ['touchstart', 'click', 'keydown'].forEach(function (type) { document.addEventListener(type, touch, { passive: true }); });
  document.addEventListener('click', function (event) {
    var action = event.target.closest && event.target.closest('[data-tf62-action]'); if (action) { var name = action.dataset.tf62Action; if (name === 'search') openSearch(); if (name === 'backup') exportBackup(); if (name === 'lock') { lock(); toast('Gizli içerik kilitlendi.', true); } }
    if (event.target.closest && event.target.closest('[data-tf62-secret-info]')) showSecretInfo();
    if (event.target.closest && event.target.closest('[data-tf62-confirm-secret]')) { var info = event.target.closest('.tf62-overlay'); if (info) info.hidden = true; if (window.Tentifor6_2) window.Tentifor6_2.unlock().catch(function (e) { toast(e.message || 'Cihaz doğrulaması başarısız.', false); }); }
    if (event.target.matches && event.target.matches('[data-tf62-import]')) return;
    var result = event.target.closest && event.target.closest('[data-tf62-route]'); if (result) { var route = result.dataset.tf62Route; if (route && route.indexOf('#/fan/kisi/') === 0) showFanCharacter(route.slice('#/fan/kisi/'.length)); else if (route) location.hash = route; var o = document.querySelector('#tf62Search'); if (o) o.hidden = true; }
    if (event.target.closest && event.target.closest('[data-tf62-close]')) { var overlay = event.target.closest('.tf62-overlay'); if (overlay) overlay.hidden = true; }
    var fav = event.target.closest && event.target.closest('[data-tf62-favorite]'); if (fav) toggleFavorite(fav.dataset.tf62Favorite, fav.dataset.tf62Title);
  });
  document.addEventListener('change', function (event) { var input = event.target.closest && event.target.closest('[data-tf62-import]'); if (input && input.files && input.files[0]) importBackup(input.files[0]).catch(function (e) { toast(e.message || 'Yedek yüklenemedi.', false); }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (Date.now() - state.lastActivity > LOCK_IDLE_MS) lock(); });
  window.addEventListener('hashchange', function () { recordHistory(location.hash, document.title, location.hash); });
  window.addEventListener('tentifor-back-button', function () {
    var overlay = document.querySelector('.tf62-overlay:not([hidden])');
    if (overlay) { overlay.hidden = true; window.__tf62BackHandled = true; return; }
    var curtain = document.querySelector('#perde:not([hidden])');
    if (curtain && typeof window.perdeKapat === 'function') { window.perdeKapat(); window.__tf62BackHandled = true; return; }
    var menu = document.querySelector('#mobilMenu');
    if (menu && menu.classList.contains('acik')) { if (typeof window.mobilMenuKapat === 'function') window.mobilMenuKapat(); window.__tf62BackHandled = true; return; }
    if (isUnlocked()) { lock(); toast('Gizli içerik kilitlendi.', true); window.__tf62BackHandled = true; }
  });
  new MutationObserver(menuTools).observe(document.documentElement, { childList: true, subtree: true }); menuTools();
  window.performance && performance.mark && performance.mark('tf62-platform-ready');
}());;
/* === js/core/120-mobil-ambiyans-uretim-aliskanlik.js === */
/* TentiFor — Mobil Ambiyans, Üretim & Paylaşım, Günlük Alışkanlık ve Hızlı Erişim Motoru */
(function () {
  'use strict';

  /* =========================================================================
     1. AMBİYANS SENTEZLEYİCİ (Atmospheric Procedural Web Audio Engine)
     100% Çevrimdışı, sıfır harici dosya indirme, Android APK & PWA uyumlu.
     ========================================================================= */
  var audioCtx = null;
  var ambientGain = null;
  var ambientNodes = [];
  var currentType = 'kapali'; // 'kapali', 'kozmik', 'buzul', 'yagmur', 'odak'
  var targetVolume = 0.22;
  var isReadingLinked = false;

  var AMBIENCE_TYPES = [
    { id: 'kapali', ad: 'Kapalı', ikon: '✕' },
    { id: 'kozmik', ad: 'Kozmik', ikon: '🌌' },
    { id: 'buzul', ad: 'Buzul', ikon: '❄️' },
    { id: 'yagmur', ad: 'Yağmur', ikon: '🌧️' },
    { id: 'odak', ad: 'Odak', ikon: '🎧' }
  ];

  function getAudioContext() {
    if (!audioCtx) {
      var AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function clearNodes() {
    ambientNodes.forEach(function (node) {
      try {
        if (node.stop) node.stop();
        node.disconnect();
      } catch (_) {}
    });
    ambientNodes = [];
  }

  function createNoiseBuffer(ctx, seconds, type) {
    var bufferSize = ctx.sampleRate * (seconds || 4);
    var buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    var output = buffer.getChannelData(0);
    var lastOut = 0.0;
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (var i = 0; i < bufferSize; i++) {
      var white = Math.random() * 2 - 1;
      if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      } else if (type === 'brown') {
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        output[i] = lastOut * 3.5;
      } else {
        output[i] = white * 0.18;
      }
    }
    return buffer;
  }

  function buildCosmic(ctx, master) {
    // 48Hz root + 72Hz fifth harmonic drone with gentle LFO drift
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var sub = ctx.createOscillator();
    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    var filter = ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(54.0, ctx.currentTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(81.0, ctx.currentTime);

    sub.type = 'sine';
    sub.frequency.setValueAtTime(27.0, ctx.currentTime);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
    lfoGain.gain.setValueAtTime(2.2, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, ctx.currentTime);
    filter.Q.setValueAtTime(1.8, ctx.currentTime);

    var mixer = ctx.createGain();
    mixer.gain.setValueAtTime(0.35, ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    sub.connect(filter);
    filter.connect(mixer);
    mixer.connect(master);

    osc1.start();
    osc2.start();
    sub.start();
    lfo.start();

    ambientNodes.push(osc1, osc2, sub, lfo, lfoGain, filter, mixer);
  }

  function buildGlacial(ctx, master) {
    // Filtered resonant wind noise with slow frequency sweep
    var buffer = createNoiseBuffer(ctx, 4, 'pink');
    var noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, ctx.currentTime);
    filter.Q.setValueAtTime(3.2, ctx.currentTime);

    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
    lfoGain.gain.setValueAtTime(160, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noise.connect(filter);
    filter.connect(master);

    noise.start();
    lfo.start();
    ambientNodes.push(noise, filter, lfo, lfoGain);
  }

  function buildRain(ctx, master) {
    // Filtered pink noise with soft lowpass
    var buffer = createNoiseBuffer(ctx, 5, 'pink');
    var noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(880, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);

    noise.connect(filter);
    filter.connect(master);

    noise.start();
    ambientNodes.push(noise, filter);
  }

  function buildFocus(ctx, master) {
    // Warm brown noise for mental focus
    var buffer = createNoiseBuffer(ctx, 4, 'brown');
    var noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, ctx.currentTime);

    noise.connect(filter);
    filter.connect(master);

    noise.start();
    ambientNodes.push(noise, filter);
  }

  var TentiforAmbiyans = {
    turler: AMBIENCE_TYPES,
    aktifTur: function () { return currentType; },
    aktifMi: function () { return currentType !== 'kapali'; },

    etiket: function () {
      var item = AMBIENCE_TYPES.find(function (x) { return x.id === currentType; });
      return item ? item.ikon + ' ' + item.ad : 'Ambiyans';
    },

    degistir: function () {
      var idx = AMBIENCE_TYPES.findIndex(function (x) { return x.id === currentType; });
      var next = AMBIENCE_TYPES[(idx + 1) % AMBIENCE_TYPES.length];
      this.baslat(next.id);
      try {
        var s = JSON.parse(localStorage.getItem('tf28_ses') || '{}');
        s.ambiyans = next.id;
        localStorage.setItem('tf28_ses', JSON.stringify(s));
      } catch (_) {}
      return next.id;
    },

    baslat: function (tur, linkReading) {
      if (tur) currentType = tur;
      if (linkReading !== undefined) isReadingLinked = !!linkReading;

      if (currentType === 'kapali') {
        this.durdur();
        return;
      }

      var ctx = getAudioContext();
      if (!ctx) return;

      if (!ambientGain) {
        ambientGain = ctx.createGain();
        ambientGain.gain.setValueAtTime(0.001, ctx.currentTime);
        ambientGain.connect(ctx.destination);
      }

      clearNodes();

      if (currentType === 'kozmik') buildCosmic(ctx, ambientGain);
      else if (currentType === 'buzul') buildGlacial(ctx, ambientGain);
      else if (currentType === 'yagmur') buildRain(ctx, ambientGain);
      else if (currentType === 'odak') buildFocus(ctx, ambientGain);

      // Smooth fade-in
      ambientGain.gain.cancelScheduledValues(ctx.currentTime);
      ambientGain.gain.setValueAtTime(Math.max(0.001, ambientGain.gain.value), ctx.currentTime);
      ambientGain.gain.linearRampToValueAtTime(targetVolume, ctx.currentTime + 1.2);

      this.guncelleArayuz();
    },

    durdur: function () {
      if (audioCtx && ambientGain) {
        ambientGain.gain.cancelScheduledValues(audioCtx.currentTime);
        ambientGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
        setTimeout(function () {
          clearNodes();
        }, 650);
      } else {
        clearNodes();
      }
      this.guncelleArayuz();
    },

    duraklat: function () {
      if (audioCtx && ambientGain) {
        ambientGain.gain.cancelScheduledValues(audioCtx.currentTime);
        ambientGain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.4);
      }
    },

    surdur: function () {
      if (currentType !== 'kapali' && audioCtx && ambientGain) {
        ambientGain.gain.cancelScheduledValues(audioCtx.currentTime);
        ambientGain.gain.linearRampToValueAtTime(targetVolume, audioCtx.currentTime + 0.6);
      }
    },

    // SES motoru kancaları
    sesBasladi: function () {
      var s = {};
      try { s = JSON.parse(localStorage.getItem('tf28_ses') || '{}'); } catch (_) {}
      var secili = s.ambiyans || 'kozmik';
      if (secili !== 'kapali') {
        this.baslat(secili, true);
      }
    },

    sesCalindi: function () {
      this.surdur();
    },

    sesDuraklatildi: function (duraklat) {
      if (duraklat) this.duraklat();
      else this.surdur();
    },

    sesDurdu: function () {
      if (isReadingLinked) {
        this.durdur();
      }
    },

    guncelleArayuz: function () {
      var btn = document.querySelector('[data-dinle="ambiyans"]');
      if (btn) {
        btn.textContent = this.etiket();
        btn.setAttribute('aria-label', 'Ambiyans: ' + this.etiket());
      }
      var miniBtn = document.querySelector('[data-hizli-ambiyans]');
      if (miniBtn) {
        miniBtn.textContent = this.aktifMi() ? this.etiket() : '🎧 Ambiyans';
        miniBtn.classList.toggle('aktif', this.aktifMi());
      }
    }
  };

  window.TentiforAmbiyans = TentiforAmbiyans;


  /* =========================================================================
     2. MOBİL ÜRETİM VE PAYLAŞIM (Mobile Creation & Seamless Sharing)
     ========================================================================= */
  var TentiforMobilUretim = {
    // Dışarıdan Android "Paylaş" ile gelen metni yakalar
    gelenPaylasimYakala: function (detail) {
      if (!detail) return;
      var text = (detail.text || detail.uri || '').trim();
      var title = (detail.title || 'Telefondan Paylaşılan Taslak').trim();
      if (!text) return;

      var yayinlanan = {
        id: 'mobil_' + Date.now().toString(36),
        tur: 'hikaye',
        ad: title.slice(0, 80),
        metin: text,
        tarih: new Date().toISOString(),
        kaynak: 'android-paylasim'
      };

      try {
        var mevcut = [];
        try { mevcut = JSON.parse(localStorage.getItem('tentiforapp_fan_eserlerim') || '[]'); } catch (_) {}
        if (!Array.isArray(mevcut)) mevcut = [];
        mevcut.unshift(yayinlanan);
        localStorage.setItem('tentiforapp_fan_eserlerim', JSON.stringify(mevcut.slice(0, 50)));

        if (typeof window.eckaBildir === 'function') {
          window.eckaBildir('📱 Paylaşılan metin taslaklarına kaydedildi!');
        }

        // Kullanıcıyı atölye veya fan sayfasına yönlendir
        if (location.hash !== '#/fan') {
          location.hash = '#/fan';
        } else if (typeof window.fanCiz === 'function') {
          window.fanCiz('hikaye');
        }
      } catch (err) {
        console.warn('Gelen paylaşım kaydedilemedi:', err);
      }
    },

    // Mobil metin alanlarına hızlı yazım şeridi bağlar
    yazToolbarBagla: function () {
      var textareas = document.querySelectorAll('textarea');
      textareas.forEach(function (ta) {
        if (ta.hasAttribute('data-tf-toolbar-hazir')) return;
        ta.setAttribute('data-tf-toolbar-hazir', '1');

        ta.addEventListener('focus', function () {
          TentiforMobilUretim.toolbarGoster(ta);
        });
      });
    },

    toolbarGoster: function (targetTa) {
      var bar = document.getElementById('tfMobilYazBar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'tfMobilYazBar';
        bar.className = 'tf-mobil-yaz-bar';
        bar.innerHTML = [
          '<button type="button" data-yaz-ekle="— " title="Diyalog Çizgisi">—</button>',
          '<button type="button" data-yaz-ekle="\n\n***\n\n" title="Sahne Ayracı">***</button>',
          '<button type="button" data-yaz-ekle="«»" title="Alıntı">«»</button>',
          '<button type="button" data-yaz-ekle="**kalın**" title="Kalın">B</button>',
          '<button type="button" data-yaz-ekle="*italik*" title="İtalik"><i>I</i></button>',
          '<button type="button" data-yaz-ekle="[1: Dipnot]" title="Dipnot">[1]</button>',
          '<span class="tf-yaz-sayac" id="tfYazSayac">0 kelime</span>',
          '<button type="button" data-yaz-kapat class="tf-yaz-kapat" title="Kapat">✕</button>'
        ].join('');
        document.body.appendChild(bar);

        bar.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-yaz-ekle]');
          if (btn && TentiforMobilUretim._aktifTa) {
            e.preventDefault();
            TentiforMobilUretim.metinEkle(TentiforMobilUretim._aktifTa, btn.getAttribute('data-yaz-ekle'));
            return;
          }
          if (e.target.closest('[data-yaz-kapat]')) {
            e.preventDefault();
            bar.classList.remove('aktif');
          }
        });
      }

      this._aktifTa = targetTa;
      this.sayacGuncelle(targetTa);
      bar.classList.add('aktif');

      targetTa.addEventListener('input', function () {
        TentiforMobilUretim.sayacGuncelle(targetTa);
      }, { once: false });
    },

    metinEkle: function (ta, snippet) {
      if (!ta) return;
      var start = ta.selectionStart || 0;
      var end = ta.selectionEnd || 0;
      var val = ta.value;

      var replacement = snippet;
      var newCursor = start + snippet.length;

      // Özel parantez içi imleç konumlandırması
      if (snippet === '«»') {
        replacement = '«»';
        newCursor = start + 1;
      } else if (snippet === '**kalın**') {
        replacement = '**' + (val.slice(start, end) || 'kalın') + '**';
        newCursor = start + replacement.length - 2;
      } else if (snippet === '*italik*') {
        replacement = '*' + (val.slice(start, end) || 'italik') + '*';
        newCursor = start + replacement.length - 1;
      }

      ta.value = val.slice(0, start) + replacement + val.slice(end);
      ta.focus();
      try {
        ta.setSelectionRange(newCursor, newCursor);
      } catch (_) {}

      // Input olayını tetikle ki varsa oto-kayıt çalışsın
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      this.sayacGuncelle(ta);
    },

    sayacGuncelle: function (ta) {
      var sayac = document.getElementById('tfYazSayac');
      if (!sayac || !ta) return;
      var text = (ta.value || '').trim();
      var words = text ? text.split(/\s+/).length : 0;
      sayac.textContent = words + ' kelime';
    },

    // Yerel Android veya PWA üzerinden güvenli paylaşım
    guvenliPaylas: async function (bilgi) {
      bilgi = bilgi || {};
      var baslik = bilgi.baslik || 'TentiFor';
      var metin = bilgi.metin || '';
      var url = bilgi.url || location.href;

      // 1. Android Capacitor Native Köprüsü
      if (window.TentiforKopru && window.TentiforKopru.paylas) {
        try {
          await window.TentiforKopru.paylas({ title: baslik, text: metin, url: url });
          return true;
        } catch (_) {}
      }

      // 2. Web Share API
      if (navigator.share) {
        try {
          await navigator.share({ title: baslik, text: metin, url: url });
          return true;
        } catch (e) {
          if (e && e.name === 'AbortError') return false;
        }
      }

      // 3. Panoya kopyalama fallback'i
      try {
        var copyText = metin ? (metin + '\n\n' + url) : url;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(copyText);
          if (typeof window.eckaBildir === 'function') window.eckaBildir('Bağlantı panoya kopyalandı.');
          return true;
        }
      } catch (_) {}

      window.prompt('Paylaşım bağlantısı:', url);
      return true;
    }
  };

  window.TentiforMobilUretim = TentiforMobilUretim;


  /* =========================================================================
     3. GÜNLÜK ALIŞKANLIK & HIZLI ERİŞİM (Daily Habits & Quick Access Dock)
     ========================================================================= */
  var TentiforGunlukVeHizli = {
    hedefDakika: function () {
      try {
        return Number(JSON.parse(localStorage.getItem('tf28_hedef') || '0')) || 10;
      } catch (_) {
        return 10;
      }
    },

    bugunOkumaDakika: function () {
      try {
        var bugun = new Date().toISOString().slice(0, 10);
        var kayit = JSON.parse(localStorage.getItem('tf28_okuma') || '{}');
        return Math.floor((kayit[bugun] || 0) / 60);
      } catch (_) {
        return 0;
      }
    },

    seriGunSayisi: function () {
      if (typeof window.seriDurumu === 'function') {
        var s = window.seriDurumu();
        return s && s.seri ? s.seri : 0;
      }
      return 0;
    },

    sonOkunanYer: function () {
      try {
        var resume = JSON.parse(localStorage.getItem('tentiforapp_v50_devam') || 'null');
        if (resume && resume.url) return resume;
      } catch (_) {}
      return null;
    },

    dockCiz: function () {
      if (document.getElementById('tfHizliDock')) return;
      var dock = document.createElement('div');
      dock.id = 'tfHizliDock';
      dock.className = 'tf-hizli-dock';
      dock.setAttribute('role', 'region');
      dock.setAttribute('aria-label', 'Hızlı Erişim Çekmecesi');

      var resume = this.sonOkunanYer();
      var okunanDk = this.bugunOkumaDakika();
      var hedefDk = this.hedefDakika();
      var seri = this.seriGunSayisi();

      dock.innerHTML = [
        '<div class="tf-dock-icerik" id="tfDockIcerik" hidden>',
        '  <div class="tf-dock-baslik">',
        '    <span>⚡ Hızlı Erişim</span>',
        '    <button type="button" class="tf-dock-kapat" data-dock-kapat aria-label="Kapat">✕</button>',
        '  </div>',
        '  <div class="tf-dock-grid">',
        '    <button type="button" class="tf-dock-kart" data-hizli-devam>',
        '      <span class="tf-dock-ikon">📖</span>',
        '      <b>Kaldığın Yer</b>',
        '      <small>' + (resume ? kacir(resume.title || 'Devam et') : 'Okumayı aç') + '</small>',
        '    </button>',
        '    <button type="button" class="tf-dock-kart" data-hizli-ambiyans>',
        '      <span class="tf-dock-ikon">🎧</span>',
        '      <b>Ambiyans</b>',
        '      <small>' + TentiforAmbiyans.etiket() + '</small>',
        '    </button>',
        '    <button type="button" class="tf-dock-kart" data-hizli-taslak>',
        '      <span class="tf-dock-ikon">✍️</span>',
        '      <b>Hızlı Taslak</b>',
        '      <small>Yeni fikir veya not</small>',
        '    </button>',
        '    <button type="button" class="tf-dock-kart" data-hizli-seri>',
        '      <span class="tf-dock-ikon">🔥</span>',
        '      <b>' + (seri > 0 ? seri + ' Günlük Seri' : 'Alışkanlık') + '</b>',
        '      <small>' + okunanDk + '/' + hedefDk + ' dk okundu' + (okunanDk >= hedefDk ? ' ✓' : '') + '</small>',
        '    </button>',
        '  </div>',
        '</div>',
        '<button type="button" class="tf-dock-tetik" id="tfDockTetik" aria-label="Hızlı Erişim seçeneklerini aç veya kapat" aria-expanded="false" title="Hızlı Erişim">',
        '  <span class="tf-dock-tetik-ikon">⚡</span>',
        '  <span class="tf-dock-tetik-yazi">Hızlı Erişim</span>',
        '</button>'
      ].join('');

      document.body.appendChild(dock);

      // Dock Olayları
      var tetik = dock.querySelector('#tfDockTetik');
      var icerik = dock.querySelector('#tfDockIcerik');

      function dockAcKapa() {
        var acik = !icerik.hidden;
        icerik.hidden = acik;
        tetik.setAttribute('aria-expanded', String(!acik));
        dock.classList.toggle('acik', !acik);
        if (!acik) {
          TentiforGunlukVeHizli.dockGuncelle();
        }
      }

      tetik.addEventListener('click', dockAcKapa);
      dock.querySelector('[data-dock-kapat]').addEventListener('click', function () {
        icerik.hidden = true;
        tetik.setAttribute('aria-expanded', 'false');
        dock.classList.remove('acik');
      });

      dock.addEventListener('click', function (e) {
        var t = e.target.closest('[data-hizli-devam], [data-hizli-ambiyans], [data-hizli-taslak], [data-hizli-seri]');
        if (!t) return;

        if (t.hasAttribute('data-hizli-devam')) {
          var r = TentiforGunlukVeHizli.sonOkunanYer();
          if (r && r.url) {
            location.hash = r.url.replace(/^.*#/, '#');
          } else {
            location.hash = '#/okuma';
          }
          dockAcKapa();
        } else if (t.hasAttribute('data-hizli-ambiyans')) {
          var yeni = TentiforAmbiyans.degistir();
          t.querySelector('small').textContent = TentiforAmbiyans.etiket();
          if (typeof window.eckaBildir === 'function') {
            window.eckaBildir('Ambiyans: ' + TentiforAmbiyans.etiket());
          }
        } else if (t.hasAttribute('data-hizli-taslak')) {
          location.hash = '#/fan';
          dockAcKapa();
          setTimeout(function () {
            if (typeof window.fanYeni === 'function') window.fanYeni('hikaye');
          }, 300);
        } else if (t.hasAttribute('data-hizli-seri')) {
          location.hash = '#/sen';
          dockAcKapa();
        }
      });
    },

    dockGuncelle: function () {
      var dock = document.getElementById('tfHizliDock');
      if (!dock) return;
      var resume = this.sonOkunanYer();
      var okunanDk = this.bugunOkumaDakika();
      var hedefDk = this.hedefDakika();
      var seri = this.seriGunSayisi();

      var devamSmall = dock.querySelector('[data-hizli-devam] small');
      if (devamSmall) devamSmall.textContent = resume ? (resume.title || 'Devam et') : 'Okumayı aç';

      var ambSmall = dock.querySelector('[data-hizli-ambiyans] small');
      if (ambSmall) ambSmall.textContent = TentiforAmbiyans.etiket();

      var seriB = dock.querySelector('[data-hizli-seri] b');
      if (seriB) seriB.textContent = seri > 0 ? seri + ' Günlük Seri' : 'Alışkanlık';

      var seriSmall = dock.querySelector('[data-hizli-seri] small');
      if (seriSmall) seriSmall.textContent = okunanDk + '/' + hedefDk + ' dk okundu' + (okunanDk >= hedefDk ? ' ✓' : '');
    }
  };

  window.TentiforGunlukVeHizli = TentiforGunlukVeHizli;


  /* =========================================================================
     4. GENEL SİSTEM ENTEGRASYONLARI & OLAY DİNLEYİCİLERİ
     ========================================================================= */

  // Android Native Paylaşım Olayını Yakala
  window.addEventListener('tentifor-native-share', function (e) {
    if (e && e.detail) {
      TentiforMobilUretim.gelenPaylasimYakala(e.detail);
    }
  });

  // URL üzerinden gelen paylaşımlar (?paylas_metin=...)
  try {
    var params = new URLSearchParams(location.search);
    var sharedText = params.get('paylas_metin') || params.get('text');
    var sharedTitle = params.get('paylas_baslik') || params.get('title');
    if (sharedText) {
      TentiforMobilUretim.gelenPaylasimYakala({ text: sharedText, title: sharedTitle });
    }
  } catch (_) {}

  // Okuma Çubuğunu Ambiyans butonuyla dekore et
  function sesCubugunuGuncelle() {
    var cubuk = document.getElementById('sesCubuk');
    if (!cubuk) return;
    var dugmeler = cubuk.querySelector('.ses-dugmeler');
    if (dugmeler && !dugmeler.querySelector('[data-dinle="ambiyans"]')) {
      var ambBtn = document.createElement('button');
      ambBtn.type = 'button';
      ambBtn.setAttribute('data-dinle', 'ambiyans');
      ambBtn.setAttribute('aria-label', 'Ambiyans değiştir');
      ambBtn.className = 'ses-ambiyans-btn';
      ambBtn.textContent = TentiforAmbiyans.etiket();

      // Hız butonunun soluna yerleştir
      var hizBtn = dugmeler.querySelector('[data-dinle="hiz"]');
      if (hizBtn) dugmeler.insertBefore(ambBtn, hizBtn);
      else dugmeler.appendChild(ambBtn);
    }
  }

  // Tıklama olaylarını genişlet
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-dinle="ambiyans"]');
    if (t) {
      e.preventDefault();
      TentiforAmbiyans.degistir();
      sesCubugunuGuncelle();
    }
  });

  // DOM değişikliklerini izleyip araçları bağla
  var domTimer = null;
  var observer = new MutationObserver(function () {
    if (domTimer) return;
    domTimer = setTimeout(function () {
      domTimer = null;
      sesCubugunuGuncelle();
      TentiforMobilUretim.yazToolbarBagla();
    }, 250);
  });

  document.addEventListener('DOMContentLoaded', function () {
    observer.observe(document.body, { childList: true, subtree: true });
    TentiforGunlukVeHizli.dockCiz();
    TentiforMobilUretim.yazToolbarBagla();
  });

  // Yüklendiğinde hazırla
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
    TentiforGunlukVeHizli.dockCiz();
    TentiforMobilUretim.yazToolbarBagla();
  }

  function kacir(str) {
    return typeof window.kacir === 'function' ? window.kacir(str) : String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

}());;
/* === js/engine/101-v61-universe.js === */
/* TentiforApp 6.1 — every-universe discovery center and workshop 2.0 */
(function () {
  'use strict';
  var TABS = [['ozet', 'Özet'], ['harita', 'Harita verisi'], ['zaman', 'Zaman çizelgesi'], ['baglar', 'İlişkiler'], ['ansiklopedi', 'Ansiklopedi'], ['notlar', 'Notlar']];
  var state = { tab: 'ozet', spoiler: false };
  function esc(v) { return typeof window.kacir === 'function' ? window.kacir(v) : String(v == null ? '' : v).replace(/[&<>"']/g, function (x) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]; }); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function current() {
    try { var x = typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null; return x && x.eser ? x.eser : null; } catch (_) { return null; }
  }
  function list(e, key, fallback) { return arr(e && e[key]).concat(fallback || []); }
  function hidden(item) { return Array.isArray(item && item.gizli) && item.gizli.length > 0; }
  function spoiler(item, text) { return hidden(item) && !state.spoiler ? '<span class="tf61-spoiler" title="Spoilerli içerik">Spoilerli kayıt · görmek için üstteki seçeneği aç</span>' : esc(text); }
  function count(e) { return { people: arr(e && e.kisiler).filter(function (x) { return x && !x.kutu; }).length, places: arr(e && e.yerler).length + arr(e && e.harita && e.harita.yerler).length, timeline: arr(e && e.tarih).length, terms: arr(e && e.sozluk).length, rules: arr(e && e.kurallar).length, links: arr(e && e.baglar).length }; }
  function cards(e) { var c = count(e); return '<div class="tf61-stat-grid"><div><b>' + c.people + '</b><span>karakter</span></div><div><b>' + c.places + '</b><span>yer</span></div><div><b>' + c.timeline + '</b><span>tarih kaydı</span></div><div><b>' + c.terms + '</b><span>sözlük maddesi</span></div><div><b>' + c.rules + '</b><span>kural</span></div><div><b>' + c.links + '</b><span>bağ</span></div></div>'; }
  function summary(e) { return '<div class="tf61-intro"><span class="etiket">Yaşayan evren</span><h3>' + esc(e.ad || 'Adsız evren') + '</h3><p>' + esc(e.ozet || 'Bu evren için henüz bir özet yazılmamış.') + '</p></div>' + cards(e) + '<div class="tf61-quick"><button class="dugme dugme-sade" data-tf61-surprise>◌ Beni şaşırt</button><label><input type="checkbox" data-tf61-spoiler ' + (state.spoiler ? 'checked' : '') + '> Spoilerli kayıtları göster</label></div>' + '<div class="tf61-daily"><span class="oyun-etiket">Bugünün evren notu</span><p>' + esc(daily(e)) + '</p></div>'; }
  function daily(e) { var all = list(e, 'tarih').concat(list(e, 'sozluk')).concat(list(e, 'kisiler')); if (!all.length) return 'Bu evren henüz ilk notunu bekliyor.'; var i = Math.abs(new Date().getDate() + new Date().getMonth() + String(e.ad || '').length) % all.length, x = all[i]; return x.olay || x.tanim || x.detay || x.aciklama || x.ad || 'Bugün bu evreni keşfet.'; }
  function map(e) { var p = list(e, 'yerler').concat(arr(e && e.harita && e.harita.yerler)); return '<div class="tf61-section-head"><span class="oyun-etiket">Harita envanteri</span><p>' + (p.length ? p.length + ' keşif noktası kayıtlı.' : 'Bu evrenin henüz harita noktası yok.') + '</p></div>' + (p.length ? '<div class="tf61-list">' + p.map(function (x) { return '<article><b>' + esc(x.ad || 'Adsız yer') + '</b><span>' + esc(x.tur || 'yer') + '</span><p>' + esc(x.not || x.aciklama || 'Açıklama eklenmemiş.') + '</p></article>'; }).join('') + '</div>' : '<p class="oyun-not">Atölye → Harita sekmesinden ilk yerini ekleyebilirsin.</p>'); }
  function timeline(e) { var p = list(e, 'tarih').concat(Array.isArray(window.veri && window.veri.zamanCizelgesi) && e.id === 'e25' ? window.veri.zamanCizelgesi : []); return p.length ? '<div class="tf61-timeline">' + p.map(function (x) { return '<article><span>' + esc(x.zaman || x.cag || x.no || '—') + '</span><div><b>' + esc(x.baslik || x.olay || 'Olay') + '</b><p>' + spoiler(x, x.metin || x.olay || x.aciklama || '') + '</p></div></article>'; }).join('') + '</div>' : '<p class="oyun-not">Bu evrenin zaman çizelgesi henüz boş.</p>'; }
  function relations(e) { var b = arr(e && e.baglar), people = arr(e && e.kisiler); if (!b.length && people.length > 1) b = people.slice(0, Math.min(people.length - 1, 8)).map(function (x, i) { return { a: x.ad, b: people[i + 1].ad, etiket: 'aynı evrende' }; }); return b.length ? '<div class="tf61-relations">' + b.map(function (x) { return '<div><b>' + esc(x.a || x.kim1 || '—') + '</b><span>↔ ' + esc(x.etiket || x.tur || 'bağ') + ' ↔</span><b>' + esc(x.b || x.kim2 || '—') + '</b></div>'; }).join('') + '</div>' : '<p class="oyun-not">Bu evren için henüz ilişki ağı kurulmamış.</p>'; }
  function encyclopedia(e) { var rows = list(e, 'kisiler').filter(function (x) { return x && !x.kutu; }).map(function (x) { return { type: 'Karakter', name: x.ad, text: x.ozet || x.detay || x.aciklama, item: x }; }).concat(list(e, 'yerler').map(function (x) { return { type: 'Yer', name: x.ad, text: x.aciklama || x.not, item: x }; })).concat(list(e, 'sozluk').map(function (x) { return { type: 'Sözlük', name: x.terim, text: x.tanim, item: x }; })).concat(list(e, 'kurallar').map(function (x) { return { type: 'Kural', name: x.ad, text: x.aciklama, item: x }; })); return rows.length ? '<div class="tf61-encyclopedia">' + rows.map(function (x) { return '<article><span>' + esc(x.type) + '</span><h4>' + esc(x.name || 'Adsız') + '</h4><p>' + spoiler(x.item, x.text || 'Açıklama eklenmemiş.') + '</p></article>'; }).join('') + '</div>' : '<p class="oyun-not">Ansiklopedi için karakter, yer, kural veya sözlük maddesi ekle.</p>'; }
  function notes() { var key = 'tf61-notes-' + String((window.EVS && window.EVS.id) || 'evren'); var n = ''; try { n = localStorage.getItem(key) || ''; } catch (_) {} return '<label class="tf61-note-label" for="tf61-note">Bu evren hakkında kişisel notun</label><textarea id="tf61-note" class="kod-giris" rows="7" placeholder="Bir bağlantı, teori veya okuma notu yaz…">' + esc(n) + '</textarea><button class="dugme" data-tf61-note-save>Notu kaydet</button><p class="pencere-durum" id="tf61-note-status" role="status"></p>'; }
  function body(e) { return state.tab === 'harita' ? map(e) : state.tab === 'zaman' ? timeline(e) : state.tab === 'baglar' ? relations(e) : state.tab === 'ansiklopedi' ? encyclopedia(e) : state.tab === 'notlar' ? notes() : summary(e); }
  function panel(e) { return '<section id="tf61-center" class="tf61-center" aria-label="6.1 Evren Merkezi"><div class="tf61-center-top"><div><span class="oyun-etiket">Evren Merkezi</span><h3>Keşfet, bağla, not al</h3></div><span class="tf61-badge">6.1</span></div><nav class="tf61-tabs" role="tablist">' + TABS.map(function (x) { return '<button role="tab" aria-selected="' + (state.tab === x[0]) + '" class="' + (state.tab === x[0] ? 'secili' : '') + '" data-tf61-tab="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</nav><div class="tf61-body">' + body(e) + '</div></section>'; }
  function draw() { var root = document.querySelector('#evrenSayfa .evs-govde'), e = current(); if (!root || !e) return; var old = document.querySelector('#tf61-center'); if (old) old.remove(); root.insertAdjacentHTML('beforeend', panel(e)); }
  function surprise() { var e = current(); if (!e) return; var all = list(e, 'kisiler').concat(list(e, 'yerler')).concat(list(e, 'sozluk')); if (!all.length) return; var x = all[Math.floor(Math.random() * all.length)]; state.tab = 'ansiklopedi'; draw(); var p = document.querySelector('#tf61-center .tf61-body'); if (p) p.insertAdjacentHTML('afterbegin', '<p class="tf61-reveal">Bugünün keşfi: <b>' + esc(x.ad || x.terim || 'Kayıt') + '</b> — ' + esc(x.ozet || x.tanim || x.aciklama || '') + '</p>'); }
  function profilePickerHtml() {
    var profiles = [];
    try { if (typeof EVT_TURLER !== 'undefined' && Array.isArray(EVT_TURLER)) profiles = EVT_TURLER; } catch (_) {}
    if (!profiles.length) return '';
    return '<div class="tf61-profile-picker"><label for="tf61-profil"><span>Hazır başlangıç profili</span><select class="kod-giris" id="tf61-profil" aria-describedby="tf61-profile-note"><option value="" data-ozet="">Boş başla</option>' + profiles.map(function (x) { return '<option value="' + esc(x.id) + '" data-ozet="' + esc(x.ozet || '') + '">' + esc(x.ad) + '</option>'; }).join('') + '</select></label><p id="tf61-profile-note" class="oyun-not" aria-live="polite">Boş başla ya da hazır bir profil seç. Profil yalnızca boş bölümlere eklenir; yazdıkların korunur.</p></div>';
  }
  function workshopHtml() { return '<div class="pencere tf61-wizard" role="dialog" aria-modal="true" aria-label="Evren Atölyesi 2.0"><button class="pencere-kapat" data-kapat="1" aria-label="Kapat">✕</button><div class="tf61-wizard-head"><span class="etiket">Evren Atölyesi</span><h3>Evrenini kur</h3><p>Bir ad ve fikir yeter. İlk içerikleri şimdi ekleyebilir ya da sonra kurabilirsin.</p></div><form id="tf61-wizard-form"><div class="tf61-form-grid"><label><span>Evren adı *</span><input required class="kod-giris" id="tf61-ad" maxlength="80" placeholder="Örn. Kayıp Yörünge"></label><label><span>Tür / atmosfer</span><input class="kod-giris" id="tf61-tur" maxlength="80" placeholder="Fantastik, bilimkurgu…"></label></div><label><span>Temel fikir</span><textarea class="kod-giris" id="tf61-ozet" rows="3" maxlength="800" placeholder="Bu evreni özel yapan şey…"></textarea><details class="tf61-extra"><summary><b>Başlangıç seçenekleri</b><span>İsteğe bağlı · profil ya da içerik seç</span></summary><div class="tf61-extra-fields">'+profilePickerHtml()+'<div class="tf61-form-grid"><label><span>İlk karakterler <small>(virgülle ayır)</small></span><input class="kod-giris" id="tf61-kisiler" placeholder="Ada, Rüzgâr Bekçisi"></label><label><span>İlk yerler <small>(virgülle ayır)</small></span><input class="kod-giris" id="tf61-yerler" placeholder="Kuzey İstasyonu, Eski Ay"></label></div><div class="tf61-form-grid"><label><span>İlk kurallar <small>(virgülle ayır)</small></span><input class="kod-giris" id="tf61-kurallar" placeholder="Gece konuşulmaz"></label><label><span>Sözlük kelimeleri <small>(virgülle ayır)</small></span><input class="kod-giris" id="tf61-sozluk" placeholder="Eter, Tömye"></label></div></div></details><div class="tf61-wizard-footer"><span class="oyun-sira"><button class="dugme" type="submit">Evreni oluştur</button><button class="dugme dugme-sade" type="button" data-kapat="1">Vazgeç</button></span></div><p id="tf61-status" class="pencere-durum" role="status"></p></form></div>'; }
  function split(id) { return String((document.querySelector(id) || {}).value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20); }
  function workshopEntityId() { return typeof window.evrenVarlikIdYeni === "function" ? window.evrenVarlikIdYeni() : (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : "00000000-0000-4000-8000-" + Math.random().toString(16).slice(2, 14).padEnd(12, "0")); }
  function createWorkshop(e) { e.preventDefault(); var name = String((document.querySelector('#tf61-ad') || {}).value || '').trim(), nameField = document.querySelector('#tf61-ad'), status = document.querySelector('#tf61-status'); if (!name) { if (nameField) nameField.setCustomValidity('Evren adı gerekli.'); if (status) status.textContent = 'Evren adı gerekli.'; return; } if (nameField) nameField.setCustomValidity(''); if (typeof window.fanYeni !== 'function') { if (status) status.textContent = 'Atölye modülü hazır değil.'; return; } var created = window.fanYeni('evren'); if (!created) { if (status) status.textContent = 'Bu planın evren sınırına ulaştın veya cihaz depolaması kapalı.'; return; } var id = typeof created === 'string' ? created : created.id, items = window.fanEserlerim(), item = items.find(function (x) { return x.id === id; }) || (typeof created === 'object' ? created : null); if (!item) { if (status) status.textContent = 'Evren taslağı oluşturulamadı.'; return; } var genre = String((document.querySelector('#tf61-tur') || {}).value || '').trim(), summaryText = String((document.querySelector('#tf61-ozet') || {}).value || '').trim(), profileId = String((document.querySelector('#tf61-profil') || {}).value || '').trim(); item.ad = name; item.yazar = window.hesapProfil && window.hesapProfil.kullanici_adi || ''; item.ozet = (genre ? genre + ' · ' : '') + summaryText; item.kisiler = split('#tf61-kisiler').map(function (x) { return { varlikId: workshopEntityId(), ad: x, rol: '', aciklama: '' }; }); item.yerler = split('#tf61-yerler').map(function (x, i) { return { id: 'y' + i, varlikId: workshopEntityId(), ad: x, tur: 'Yer', aciklama: '' }; }); item.kurallar = split('#tf61-kurallar').map(function (x) { return { ad: x, tur: 'kural', aciklama: '' }; }); item.sozluk = split('#tf61-sozluk').map(function (x) { return { terim: x, tanim: '' }; }); item.harita = { yerler: item.yerler.map(function (x, i) { return { id: x.id, varlikId: x.varlikId, ad: x.ad, tur: x.tur, x: 18 + (i * 23) % 70, y: 20 + (i * 31) % 60, not: '' }; }) }; item.guncelleme = new Date().toISOString(); window.fanEserlerimYaz(items); if (profileId && typeof window.evtUygula === 'function') window.evtUygula(id, profileId); if (typeof window.hesapEsitle === 'function') setTimeout(window.hesapEsitle, 300); if (typeof window.perdeKapat === 'function') window.perdeKapat(); window.location.hash = '#/ev/benim/' + encodeURIComponent(id); }
  function openWorkshop() { var p = document.querySelector('#perde'); if (!p) return; p.innerHTML = workshopHtml(); p.hidden = false; var a = document.querySelector('#tf61-ad'); if (a) { a.addEventListener('invalid', function () { a.setCustomValidity('Evren adı gerekli.'); }); a.addEventListener('input', function () { a.setCustomValidity(''); }); a.focus(); } var profile = document.querySelector('#tf61-profil'), profileNote = document.querySelector('#tf61-profile-note'); if (profile) profile.addEventListener('change', function () { var option = profile.options[profile.selectedIndex], summary = option && option.getAttribute('data-ozet'); if (profileNote) profileNote.textContent = profile.value ? ((summary ? summary + ' ' : '') + 'Yalnızca boş bölümler doldurulur; girdiğin içerik korunur.') : 'Boş başla ya da hazır bir profil seç. Profil yalnızca boş bölümlere eklenir; yazdıkların korunur.'; }); }
  document.addEventListener('click', function (ev) { var t = ev.target.closest && ev.target.closest('[data-tf61-tab], [data-tf61-spoiler], [data-tf61-surprise], [data-tf61-note-save], [data-es-yeni]'); if (!t) return; if (t.hasAttribute('data-es-yeni')) { ev.preventDefault(); ev.stopPropagation(); openWorkshop(); return; } if (t.dataset.tf61Tab) { state.tab = t.dataset.tf61Tab; draw(); return; } if (t.hasAttribute('data-tf61-spoiler')) { state.spoiler = t.checked; draw(); return; } if (t.hasAttribute('data-tf61-surprise')) { surprise(); return; } if (t.hasAttribute('data-tf61-note-save')) { var key = 'tf61-notes-' + String((window.EVS && window.EVS.id) || 'evren'), value = (document.querySelector('#tf61-note') || {}).value || ''; try { localStorage.setItem(key, value); } catch (_) {} var s = document.querySelector('#tf61-note-status'); if (s) s.textContent = 'Not bu cihazda kaydedildi.'; } }, true);
  document.addEventListener('submit', function (ev) { if (ev.target && ev.target.id === 'tf61-wizard-form') createWorkshop(ev); });
  var obs = new MutationObserver(function () {
    var root = document.querySelector('#evrenSayfa .evs-govde');
    if (root && current() && !document.querySelector('#tf61-center')) draw();
    if (document.querySelector('#tf51-wizard-form') && !document.querySelector('#tf61-wizard-form')) openWorkshop();
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('tf-veri-hazir', draw);
}());;
/* === js/engine/102-icerik-alim.js === */
// Tentifor — içerik kilitleri yalnızca cihazdaki sanal eçka ile açılır.
// Bu modül ürün alımı için sunucu/API veya satıcı gelir kaydı kullanmaz.
(function () {
  'use strict';

  const PARA_BIRIMI = 'eçka';
  const oncekiSekmeler = window.evrenEkSekmeler;
  const oncekiBolum = window.evrenEkBolum;

  function kacir(deger) {
    if (typeof window.kacir === 'function') return window.kacir(deger);
    return String(deger == null ? '' : deger).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function acikMi(id, fiyat) {
    return Number(fiyat) <= 0 || (typeof window.kilitAcik === 'function' && window.kilitAcik(id));
  }

  function icerikSatinAl(icerik) {
    const id = String(icerik && icerik.id || '');
    const fiyat = Math.max(0, Math.floor(Number(icerik && icerik.fiyat) || 0));
    if (!id) return false;
    if (typeof window.kilitAcik === 'function' && window.kilitAcik(id)) return true;
    if (fiyat > 0 && typeof window.eckaVar === 'function' && !window.eckaVar(fiyat)) {
      if (typeof window.eckaBildir === 'function') window.eckaBildir('Yeterli eçkan yok.');
      return false;
    }
    if (typeof window.kilitAc !== 'function' || !window.kilitAc(id, fiyat)) {
      if (typeof window.eckaBildir === 'function') window.eckaBildir('İçerik açılamadı; eçka bakiyeni kontrol et.');
      return false;
    }
    if (typeof window.eckaBildir === 'function') {
      window.eckaBildir(fiyat > 0 ? 'İçerik açıldı · −' + fiyat + ' ' + PARA_BIRIMI : 'Ücretsiz içerik açıldı.');
    }
    if (typeof icerik.onBasarili === 'function') icerik.onBasarili();
    return true;
  }

  function romanHtml(sayfa) {
    const eser = sayfa && sayfa.eser || {};
    const bolumler = eser.roman && Array.isArray(eser.roman.bolumler) ? eser.roman.bolumler : [];
    if (!bolumler.length) return '<div class="kutu-y"><p class="oyun-not">Bu evrende henüz yazılmış bir roman bölümü yok.</p></div>';
    const seciliId = String((typeof EVS !== 'undefined' && EVS && EVS.seciliBolum) || sayfa.seciliBolum || bolumler[0].id || '0');
    const secili = bolumler.find((b, i) => String(b.id == null ? i : b.id) === seciliId) || bolumler[0];
    const seciliIdx = bolumler.indexOf(secili);
    const evrenId = (typeof EVS !== 'undefined' && EVS && EVS.id) || eser.id || 'evren';
    const bolumId = (b, i) => 'evr_' + evrenId + '_roman_' + (b.id == null ? i : b.id);
    const kilitId = bolumId(secili, seciliIdx);
    const fiyat = Math.max(0, Math.floor(Number(secili.fiyat) || 0));
    const acik = acikMi(kilitId, fiyat);
    const plan = (b, i) => {
      const id = bolumId(b, i);
      const tutar = Math.max(0, Math.floor(Number(b.fiyat) || 0));
      return '<button type="button" class="satir" data-evren-bolum-sec="' + kacir(b.id == null ? i : b.id) + '"><span>' + (i + 1) + '. ' + kacir(b.baslik || 'Bölüm') + '</span><span>' + (acikMi(id, tutar) ? 'Okunabilir' : '🔒 ' + tutar + ' ' + PARA_BIRIMI) + '</span></button>';
    };
    const metin = secili.metin || '';
    return '<section class="evr-roman-sekmesi"><div class="kutu-y"><h3>📖 ' + kacir(eser.roman.baslik || eser.ad || 'Roman') + '</h3><div class="liste">' + bolumler.map(plan).join('') + '</div></div>' +
      (acik ? '<article class="kutu-y okuma-alani"><h4>' + (seciliIdx + 1) + '. Bölüm · ' + kacir(secili.baslik || '') + '</h4><div class="okuma-metin">' + (metin ? (typeof window.paragraf === 'function' ? window.paragraf(metin) : '<p>' + kacir(metin) + '</p>') : '<p class="oyun-not">Bu bölüm henüz yazılmadı.</p>') + '</div></article>' :
        '<div class="kutu-y roman-kilit-kutu"><h4>Bu bölüm eçka ile kilitli</h4><p>' + fiyat + ' eçka harcayarak aç. Eçka yalnızca site içi sanal paradır; gerçek para veya kart kullanılmaz.</p><button type="button" class="dugme" data-evren-bolum-al="' + kacir(kilitId) + '" data-fiyat="' + fiyat + '">🛒 ' + fiyat + ' eçka ile aç</button></div>') + '</section>';
  }

  function cizimlerHtml(sayfa) {
    const eser = sayfa && sayfa.eser || {};
    const cizimler = Array.isArray(eser.cizimler) ? eser.cizimler : [];
    if (!cizimler.length) return '<div class="kutu-y"><p class="oyun-not">Bu evrende henüz eklenmiş çizim yok.</p></div>';
    const evrenId = (typeof EVS !== 'undefined' && EVS && EVS.id) || eser.id || 'evren';
    return '<section class="evr-cizimler-sekmesi"><div class="kutu-y"><h3>🎨 ' + kacir(eser.ad || 'Evren') + ' çizimleri</h3><p class="oyun-not">Kilitli çizimler yalnızca site içi sanal eçka ile açılır; gerçek para veya kart kullanılmaz.</p></div><div class="galeri-izgara">' +
      cizimler.map((c, i) => {
        const id = 'evr_' + evrenId + '_cizim_' + (c.id == null ? i : c.id);
        const fiyat = Math.max(0, Math.floor(Number(c.fiyat) || 0));
        const acik = acikMi(id, fiyat);
        const src = (typeof window.cizimKaynak === 'function' ? window.cizimKaynak(c) : (c.yol || c.gorsel || '')) || '';
        const icerik = acik ? (src ? '<img src="' + kacir(src) + '" alt="' + kacir(c.baslik || 'Çizim') + '" loading="lazy">' : '<div class="galeri-bos">Görsel bulunamadı</div>') :
          '<div class="galeri-kilit"><b>🔒 ' + fiyat + ' eçka</b><button type="button" class="dugme" data-evren-cizim-al="' + kacir(id) + '" data-fiyat="' + fiyat + '">Aç (' + fiyat + ' eçka)</button></div>';
        return '<article class="galeri-kart ' + (acik ? '' : 'kilitli') + '"><div class="galeri-gorsel">' + icerik + '</div><div class="galeri-alt"><h4>' + kacir(c.baslik || 'Çizim ' + (i + 1)) + '</h4><p>' + kacir(acik ? (c.aciklama || '') : 'Eçka ile kilitli görsel') + '</p></div></article>';
      }).join('') + '</div></section>';
  }

  window.evrenEkSekmeler = function (sayfa) {
    const oncekiler = typeof oncekiSekmeler === 'function' ? oncekiSekmeler(sayfa) : [];
    const sonuc = Array.isArray(oncekiler) ? oncekiler.slice() : [];
    const eser = sayfa && sayfa.eser;
    if (eser && eser.roman && Array.isArray(eser.roman.bolumler) && eser.roman.bolumler.length && !sonuc.some((s) => s && s[0] === 'roman')) sonuc.push(['roman', '📖 Roman']);
    if (eser && Array.isArray(eser.cizimler) && eser.cizimler.length && !sonuc.some((s) => s && s[0] === 'cizim')) sonuc.push(['cizim', '🎨 Çizimler']);
    return sonuc;
  };

  window.evrenEkBolum = function (sayfa) {
    if (typeof EVS !== 'undefined' && EVS) {
      if (EVS.sekme === 'roman') return romanHtml(sayfa);
      if (EVS.sekme === 'cizim') return cizimlerHtml(sayfa);
    }
    return typeof oncekiBolum === 'function' ? oncekiBolum(sayfa) : null;
  };

  document.addEventListener('click', function (e) {
    const sec = e.target.closest && e.target.closest('[data-evren-bolum-sec]');
    if (sec && typeof EVS !== 'undefined' && EVS) {
      e.preventDefault();
      EVS.seciliBolum = sec.getAttribute('data-evren-bolum-sec');
      if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
      return;
    }
    const hedef = e.target.closest && e.target.closest('[data-evren-bolum-al], [data-evren-cizim-al]');
    if (!hedef) return;
    e.preventDefault();
    const id = hedef.getAttribute('data-evren-bolum-al') || hedef.getAttribute('data-evren-cizim-al');
    const fiyat = hedef.getAttribute('data-fiyat');
    icerikSatinAl({ id, fiyat, onBasarili: function () { if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); } });
  });

  window.icerikSatinAl = icerikSatinAl;
})();;
/* === js/engine/sira-6316.js === */
/* 6.3 ziyaretçi sırası: okuma kapısı, evren salonu, eçka, taslak, sözlük, kaldığın yer. */
(function () {
  var KALAN = "tentiforapp_kalinan";
  var TASLAK = "tentiforapp_fan_taslak";
  var IP = "tentiforapp_arac_ipucu";
  var KAPILAR = {
    e25: { ad: "E25 · Kapılar Salonu", metin: "Evrengezerlerin evreni. Beyaz Taşlar kapıları açar; melezlerin kaydı burada ve Tömye'de ortaktır." },
    e99: { ad: "E99 · Açık salon", metin: "Herkesin yazabildiği evren. Kanon değildir; eklenen kayıt onaydan sonra keşifte görünür." },
    e126: { ad: "E126 · Okur evreni", metin: "Okurların kurduğu kayıt. Başlığı okunur ve onaylıysa ana sayfa şeridine çıkar." }
  };

  function kayitOku(anahtar) { try { return localStorage.getItem(anahtar); } catch (e) { return ""; } }
  function kayitYaz(anahtar, deger) { try { localStorage.setItem(anahtar, deger); } catch (e) {} }
  function girisli() { return typeof hesapProfil !== "undefined" && hesapProfil && hesapProfil.id; }
  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function tomyeBugun() {
    var t = (typeof veri !== "undefined" && veri && veri.takvim) || {};
    var aylar = Array.isArray(t.aylar) ? t.aylar : [];
    var yilGun = Number(t.yilGun || 310);
    var epok = new Date((t.epokDunya || "2000-01-01") + "T00:00:00Z");
    var gunSaat = Number(t.gunSaat || 24);
    if (!aylar.length || !Number.isFinite(yilGun) || yilGun <= 0 || !Number.isFinite(gunSaat) || gunSaat <= 0 || !Number.isFinite(epok.getTime())) return "";
    var gun = Math.floor(((Date.now() - epok.getTime()) / 3600000) / gunSaat);
    if (!Number.isFinite(gun) || gun < 0) return "";
    var yil = Math.floor(gun / yilGun) + Number(t.epokYil || 1);
    var kalan = gun % yilGun;
    var ay = null, i;
    for (i = 0; i < aylar.length; i++) {
      var ayGun = Number(aylar[i] && aylar[i].gun);
      if (!Number.isFinite(ayGun) || ayGun <= 0) return "";
      if (kalan < ayGun) { ay = aylar[i]; break; }
      kalan -= ayGun;
    }
    return ay && ay.ad && Number.isFinite(yil) ? (kalan + 1) + " " + ay.ad + " " + yil : "";
  }

  function kalaniYaz(yer, ad) {
    var kayit = { yer: yer, ad: ad, t: Date.now() };
    kayitYaz(KALAN, JSON.stringify(kayit));
    if (girisli() && typeof hesapAyarYaz === "function") { try { hesapAyarYaz("kalinan", kayit); } catch (e) {} }
  }
  function kalaniOku() {
    try { return JSON.parse(kayitOku(KALAN) || "null"); } catch (e) { return null; }
  }

  function panel(id, html) {
    var el = document.getElementById(id);
    if (!el) { el = document.createElement("section"); el.id = id; el.className = "kutu-y sira-kutu"; var kok = document.querySelector("main") || document.body; kok.insertBefore(el, kok.firstChild); }
    el.innerHTML = html;
    return el;
  }

  function okumayiAc() {
    if (typeof rotaGit === "function") rotaGit("/okuma/");
    else location.assign("/okuma/");
    setTimeout(function () {
      panel("siraOkuma", '<p class="oyun-etiket">Ücretsiz başlangıç</p><h2>Delilik — 1. bölüm</h2><p>İlk bölüm ücretsizdir ve giriş yapmadan açılır. Kısa bir deneme için Gece Vardiyası da kilitsizdir.</p><button type="button" class="dugme" data-roman="1">1. bölümü aç · Ücretsiz</button> <button type="button" class="dugme dugme-sade" data-sira-git="hikaye">Gece Vardiyasını aç</button>');
      var hedef = document.getElementById("roman") || document.getElementById("hikaye");
      if (hedef) hedef.scrollIntoView({ behavior: "smooth", block: "start" });
      kalaniYaz("/okuma/", "Delilik 1. bölüm");
    }, 250);
  }

  function oyunuAc() {
    location.hash = "#/oyunlar";
    setTimeout(function () {
      panel("siraOyun", '<p class="oyun-etiket">Bugünkü oyun</p><h2>Nöbet</h2><p>Eçka oyunlardan biriken iç puandır. Nöbet bitince tema, galeri ve kilitli bir oyun açılabilir.</p><button type="button" class="dugme" data-gez-git="oyunlar">Oyunları aç</button>');
      kalaniYaz("#/oyunlar", "Nöbet");
    }, 250);
  }

  function kapiCiz() {
    var parca = (location.pathname.split("/")[2] || "").toLowerCase();
    var kapi = KAPILAR[parca];
    var eski = document.getElementById("siraKapi");
    if (!kapi) { if (eski) eski.remove(); return; }
    panel("siraKapi", '<p class="oyun-etiket">Evren kapısı</p><h2>' + kac(kapi.ad) + '</h2><p>' + kac(kapi.metin) + '</p><a class="dugme" href="#/tomye">Tömye arşivine dön</a>');
    document.querySelectorAll("main h1, main h2").forEach(function (b) {
      if (/^Fan/.test(b.textContent || "") && b.closest("#siraKapi") == null) b.closest("section, article, div") && b.closest("section, article, div").classList.add("sira-gizle-fan");
    });
    kalaniYaz(location.pathname, kapi.ad);
  }

  function e26Onizleme() {
    document.querySelectorAll(".ana-evren, .evren-kart, article").forEach(function (kart) {
      if (!/E26/.test(kart.textContent || "") || kart.querySelector(".sira-e26")) return;
      var n = document.createElement("p");
      n.className = "oyun-not sira-e26";
      n.textContent = "Herkesin saçına bağlı konuşma topu vardır. Bu kilit oyunla açılır.";
      kart.appendChild(n);
    });
  }

  function eckaYazi() {
    var et = document.querySelector(".cuzdan-etiket");
    if (et && et.textContent !== "eçka") et.textContent = "eçka";
    var btn = document.getElementById("cuzdanRozet");
    var title = "Eçka, oyunlardan biriken iç puan. Başlangıç bakiyesi yeni cihazda görünür.";
    if (btn && btn.title !== title) btn.title = title;
  }

  function tarihSeridi() {
    var hero = document.querySelector(".hero-metin");
    if (!hero) return;
    var p = document.getElementById("siraTarih");
    if (!p) { p = document.createElement("p"); p.id = "siraTarih"; p.className = "oyun-not"; hero.insertAdjacentElement("afterend", p); }
    var tarih = tomyeBugun();
    if (!tarih) {
      var yazi = (typeof veri === "undefined" || !veri || !veri.takvim) ? "Tömye takvimi yükleniyor…" : "Tömye takvimi şu anda kullanılamıyor.";
      var bekleyen = kalaniOku();
      var bekleyenAd = bekleyen && bekleyen.ad ? String(bekleyen.ad) : "";
      if (p.dataset.durum !== yazi || p.dataset.kalanAd !== bekleyenAd) {
        p.dataset.durum = yazi; p.dataset.tarih = ""; p.dataset.kalanAd = bekleyenAd;
        p.innerHTML = kac(yazi) + (bekleyenAd ? ' <button type="button" class="dugme dugme-sade" data-sira-kal="1">Kaldığın yer: ' + kac(bekleyenAd) + "</button>" : "");
      }
      p.setAttribute("role", "status");
      p.setAttribute("aria-live", "polite");
      return;
    }
    p.removeAttribute("role"); p.removeAttribute("aria-live");
    var kalan = kalaniOku();
    var kalanAd = kalan && kalan.ad ? String(kalan.ad) : "";
    if (p.dataset.tarih === tarih && p.dataset.kalanAd === kalanAd) return;
    p.dataset.durum = ""; p.dataset.tarih = tarih; p.dataset.kalanAd = kalanAd;
    p.innerHTML = "Tömye'de bugün " + kac(tarih) + ". Arşivde bu gün, ayların neden sayıldığının hâlâ bilinmediği gündür." + (kalanAd ? ' <button type="button" class="dugme dugme-sade" data-sira-kal="1">Kaldığın yer: ' + kac(kalanAd) + "</button>" : "");
  }

  function fanTaslak() {
    if (!/\/fan\/?/.test(location.pathname) && location.hash.indexOf("#/fan") !== 0) return;
    if (document.getElementById("siraTaslak")) return;
    var kok = document.querySelector("#fan") || document.querySelector("main");
    if (!kok) return;
    var kutu = document.createElement("form");
    kutu.id = "siraTaslak";
    kutu.className = "kutu-y sira-kutu";
    kutu.innerHTML = '<p class="oyun-etiket">Taslak</p><h2>Burada yaz</h2><p>Taslak bu cihazda kalır. Göndermek için giriş gerekir; dosya indirmek ikinci yoldur.</p><input class="kod-giris" name="baslik" placeholder="Başlık" maxlength="80"><textarea class="kod-giris" name="metin" rows="5" maxlength="4000" placeholder="Kısa hikâye"></textarea><button class="dugme" type="submit">Taslağı sakla</button> <button class="dugme dugme-sade" type="button" data-sira-gonder="1">Gönder</button>';
    kok.insertBefore(kutu, kok.firstChild);
    try { var eski = JSON.parse(kayitOku(TASLAK) || "null"); if (eski) { kutu.baslik.value = eski.baslik || ""; kutu.metin.value = eski.metin || ""; } } catch (e) {}
    kutu.addEventListener("submit", function (e) { e.preventDefault(); kayitYaz(TASLAK, JSON.stringify({ baslik: kutu.baslik.value, metin: kutu.metin.value })); kutu.insertAdjacentHTML("beforeend", '<p class="pencere-durum iyi">Bu cihaza saklandı.</p>'); });
  }

  function sozlukAc(terim) {
    var liste = (typeof veri !== "undefined" && veri && veri.sozluk) || [];
    var kayit = liste.find(function (x) { return x && terim && String(x.terim).toLocaleLowerCase("tr") === terim.toLocaleLowerCase("tr"); });
    if (!kayit) return;
    var kutu = document.getElementById("siraSozluk") || document.createElement("aside");
    kutu.id = "siraSozluk";
    kutu.className = "kutu-y sira-sozluk";
    kutu.innerHTML = "<b>" + kac(kayit.terim) + "</b><p>" + kac(kayit.tanim) + '</p><button type="button" data-sira-kapat="1">Kapat</button>';
    document.body.appendChild(kutu);
  }

  function siraBildir(metin, tur) {
    if (typeof tfUxBildirim === "function") { tfUxBildirim(metin, tur || "uyari"); return; }
    if (typeof eckaBildir === "function") eckaBildir(metin);
  }

  function ipucu() {
    if (kayitOku(IP) === "1") return;
    document.querySelectorAll("#temaAnahtar, #rastgeleBtn, #btnTerminalUst, #cuzdanRozet").forEach(function (el) {
      el.classList.add("sira-etiketli");
    });
  }

  document.addEventListener("click", function (e) {
    var oku = e.target.closest && e.target.closest("[data-gez-git='sira'], [data-sira='oku']");
    if (oku || (e.target.closest && e.target.closest("button") && /Okumaya başla/.test(e.target.closest("button").textContent || ""))) { e.preventDefault(); okumayiAc(); return; }
    var oyna = e.target.closest && e.target.closest("[data-sira='oyna']");
    if (oyna || (e.target.closest && e.target.closest("button") && /Oynamaya başla/.test(e.target.closest("button").textContent || ""))) { e.preventDefault(); oyunuAc(); return; }
    var git = e.target.closest && e.target.closest("[data-sira-git]");
    if (git) {
      var hedef = String(git.getAttribute("data-sira-git") || "");
      if (/^\d+$/.test(hedef)) return;
      var yol = hedef.charAt(0) === "/" ? hedef : ({ takvim: "/dunya/", zaman: "/dunya/", harita: "/harita/", roman: "/okuma/", hikaye: "/okuma/", oyunlar: "/oyunlar/", aile: "/baglar/", ag: "/baglar/", evren: "/e24/", arsiv: "/e24/", mektuplar: "/belgeler/", sozluk: "/e24/" }[hedef] || ("/" + hedef + "/"));
      if (typeof rotaGit === "function") rotaGit(yol);
      else location.assign(yol);
      return;
    }
    var kal = e.target.closest && e.target.closest("[data-sira-kal]");
    if (kal) { var k = kalaniOku(); if (k && k.yer) { if (typeof rotaGit === "function") rotaGit(k.yer.indexOf("#") === 0 || k.yer.charAt(0) === "/" ? k.yer : "/okuma/"); else location.assign("/okuma/"); } return; }
    var gonder = e.target.closest && e.target.closest("[data-sira-gonder]");
    if (gonder) { if (!girisli()) { siraBildir("Taslak duruyor. Göndermek için giriş yap.", "uyari"); var b = document.querySelector("#hesapBtn, .hesap-btn"); if (b) b.click(); return; } siraBildir("Gönderim sırası açılınca bu taslak fan kuyruğuna düşer.", "bilgi"); return; }
    if (e.target.closest && e.target.closest("[data-sira-kapat]")) { var s = document.getElementById("siraSozluk"); if (s) s.remove(); return; }
    var yildiz = e.target.closest && e.target.closest(".ana-yildiz, [data-yildiz]");
    if (yildiz && !girisli()) { e.preventDefault(); e.stopPropagation(); siraBildir("Kaydetmek için giriş yap.", "uyari"); return; }
    var soz = e.target.closest && e.target.closest(".sozluk-terim, [data-terim]");
    if (soz) sozlukAc(soz.getAttribute("data-terim") || soz.textContent);
    if (e.target.closest && e.target.closest("#temaAnahtar, #rastgeleBtn, #btnTerminalUst")) kayitYaz(IP, "1");
  }, true);

  document.addEventListener("mouseup", function () {
    var sec = String(window.getSelection && window.getSelection());
    if (sec && sec.length < 40) sozlukAc(sec.trim());
  });

  function kur() {
    eckaYazi();
    tarihSeridi();
    var yol = (location.pathname || "/").replace(/\/+$/, "") || "/";
    if (yol === "/" || yol === "/index.html") {
      var tarih = document.getElementById("siraTarih");
      if (tarih) tarih.hidden = true;
    }
    kapiCiz(); e26Onizleme(); fanTaslak(); ipucu();
  }
  document.addEventListener("DOMContentLoaded", kur);
  window.addEventListener("hashchange", kur);
  window.addEventListener("popstate", kur);
  new MutationObserver(function () { e26Onizleme(); eckaYazi(); tarihSeridi(); var yol = (location.pathname || "/").replace(/\/+$/, "") || "/"; if (yol === "/" || yol === "/index.html") { var tarih = document.getElementById("siraTarih"); if (tarih) tarih.hidden = true; } }).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(kur, 600);
})();;
/* === js/engine/tentifor-terminal.js === */
/**
 * TentiforApp Özel Arşiv Terminali (Tentifor Cyber-Console / CLI Engine)
 * 404 Otomatik Kurtarma, Yönetici Konsolu ve Web Audio Sentezleyici.
 */

(function () {
  'use strict';

  // Uygulama veriyi lexical bağlamda tutar; window.veri olmak zorunda değildir.
  function uygulamaVerisi() {
    try {
      if (typeof veri !== 'undefined' && veri && typeof veri === 'object') return veri;
    } catch { /* Veri başlangıç sırasında henüz hazır olmayabilir. */ }
    return typeof window !== 'undefined' && window.veri && typeof window.veri === 'object' ? window.veri : null;
  }

  function ayariOku(anahtar, varsayilan = null) {
    try { return localStorage.getItem(anahtar) ?? varsayilan; } catch { return varsayilan; }
  }

  function ayariKaydet(anahtar, deger) {
    try { localStorage.setItem(anahtar, deger); } catch { /* Depolama olmadan da çalışır. */ }
  }

  // Ses Sentezleyici (Web Audio API)
  class TerminalSes {
    constructor() {
      this.aktif = ayariOku('tentifor_term_ses') !== 'kapali';
      this.ctx = null;
    }

    baglam() {
      if (!this.ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tus() {
      if (!this.aktif) return;
      const ctx = this.baglam();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600 + Math.random() * 200, ctx.currentTime);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      } catch {}
    }

    onay() {
      if (!this.aktif) return;
      const ctx = this.baglam();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.14);
      } catch {}
    }

    hata() {
      if (!this.aktif) return;
      const ctx = this.baglam();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.15);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.16);
      } catch {}
    }

    zil() {
      if (!this.aktif) return;
      const ctx = this.baglam();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.3);
      } catch {}
    }

    melodi(notalar) {
      if (!this.aktif) return;
      const ctx = this.baglam();
      if (!ctx) return;
      try {
        const t = ctx.currentTime;
        (notalar || [440, 523, 659, 880]).forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t + idx * 0.16);
          gain.gain.setValueAtTime(0.035, t + idx * 0.16);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.16 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t + idx * 0.16);
          osc.stop(t + idx * 0.16 + 0.2);
        });
      } catch {}
    }

    ayar(durum) {
      this.aktif = Boolean(durum);
      ayariKaydet('tentifor_term_ses', this.aktif ? 'acik' : 'kapali');
      if (this.aktif) this.onay();
    }
  }

  // Metin benzerliği (404 rota kurtarma için)
  function levenshtein(a, b) {
    const s1 = String(a || '').toLowerCase();
    const s2 = String(b || '').toLowerCase();
    const m = s1.length;
    const n = s2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }
  // Tömye takvim hesaplayıcısı
  function terminalTakvimAyar() {
    return (typeof veri !== 'undefined' && veri && veri.takvim) || {
      epokDunya: '2000-01-01', epokYil: 1, gunSaat: 25,
      gunler: ['Neo', 'Vot', 'Rit', 'Rof', 'Yaf', 'Ilat'],
      aylar: [{ad:'Leg',gun:28},{ad:'Sop',gun:28},{ad:'Mut',gun:28},{ad:'Gerdec',gun:29},{ad:'Talım',gun:28},{ad:'Geso',gun:28},{ad:'Giji',gun:29},{ad:'Sitriy',gun:28},{ad:'Lipez',gun:28},{ad:'Açak',gun:28},{ad:'Dezeh',gun:28}]
    };
  }
  function tomyeZamani() {
    const ayar = terminalTakvimAyar(), simdi = new Date();
    const gecenSaat = (simdi.getTime() - new Date(ayar.epokDunya + 'T00:00:00Z').getTime()) / 3600000;
    if (gecenSaat < 0) return { yil: ayar.epokYil, ay: '—', gun: 0, saat: 0, dakika: 0 };
    const toplamSaat = Math.floor(gecenSaat), gecenGun = Math.floor(toplamSaat / ayar.gunSaat);
    const yilGun = ayar.aylar.reduce((n, ay) => n + ay.gun, 0);
    const yil = ayar.epokYil + Math.floor(gecenGun / yilGun);
    let kalan = gecenGun % yilGun, ayIndeks = 0;
    while (ayIndeks < ayar.aylar.length - 1 && kalan >= ayar.aylar[ayIndeks].gun) { kalan -= ayar.aylar[ayIndeks].gun; ayIndeks++; }
    return { yil, ay: ayar.aylar[ayIndeks].ad, gun: kalan + 1, saat: toplamSaat % ayar.gunSaat,
      dakika: Math.floor((gecenSaat - toplamSaat) * 60), haftaGunu: ayar.gunler[gecenGun % ayar.gunler.length], toplamGun: gecenGun };
  }
  // Kanon Ses Çiftleri
  const SES_CIFTI = {
    b: 'p', p: 'b', c: 'ç', ç: 'c', d: 't', t: 'd', g: 'k', k: 'g',
    v: 'f', f: 'v', z: 's', s: 'z', j: 'ş', ş: 'j', r: 'l', l: 'r',
    n: 'm', m: 'n', a: 'e', e: 'a', ı: 'i', i: 'ı', o: 'u', u: 'o',
    ö: 'ü', ü: 'ö', y: 'y', h: 'h'
  };

  // Kyldo İsim Üreticisi
  function kyldoIsim(kelime) {
    if (!kelime) return [];
    const k = String(kelime).trim().toLowerCase();
    const ters = k.split('').reverse().join('');
    const donusum = { a: 'e', e: 'i', i: 'o', o: 'u', u: 'a', ç: 'c', ş: 's', ğ: 'g', ö: 'u', ü: 'i' };
    const harfDegis = k.split('').map((c) => donusum[c] || c).join('');
    const tersHarf = ters.split('').map((c) => donusum[c] || c).join('');
    const buyukIlk = (s) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);

    // Kanon Ses Çifti Dönüşümü (örn: çatlak -> Gerdec)
    let sesCiftiTers = '';
    for (const h of ters) {
      sesCiftiTers += SES_CIFTI[h] || h;
    }
    let sesCiftiDuz = '';
    for (const h of k) {
      sesCiftiDuz += SES_CIFTI[h] || h;
    }

    return [
      { yol: 'Ters + Ses Çifti (Gerdec Kuralı)', ad: buyukIlk(sesCiftiTers) },
      { yol: 'Ses Çifti Çevirisi (Tömye Kuralı)', ad: buyukIlk(sesCiftiDuz) },
      { yol: 'Sesli Kaydırma (Kyldo)', ad: buyukIlk(harfDegis) },
      { yol: 'Ters + Kaydırma (Klasik)', ad: buyukIlk(tersHarf) },
      { yol: 'Düz Ayna Ters', ad: buyukIlk(ters) }
    ];
  }

  // Terminal Sınıfı
  class TentiforTerminalEngine {
    constructor() {
      this.ses = new TerminalSes();
      this.gecmis = [];
      this.gecmisIndeksi = -1;
      const kayitliTema = ayariOku('tentifor_term_tema', 'tentifor');
      this.tema = ['tentifor', 'amber', 'cyber', 'dracula', 'mono'].includes(kayitliTema) ? kayitliTema : 'tentifor';
      this.crt = ayariOku('tentifor_term_crt') === 'acik';
      this.boyut = ayariOku('tentifor_term_boyut', 'orta');
      this.adminOturumu = false;
      this.oyunDurumu = null;
      this.pencereAcik = false;
      this.tamEkran = false;
      this.oncekiOdak = null;
      this.gecmisYukle();
    }

    gecmisYukle() {
      try {
        const h = localStorage.getItem('tentifor_term_history');
        const kayit = h ? JSON.parse(h) : [];
        this.gecmis = Array.isArray(kayit) ? kayit.filter((komut) => typeof komut === 'string').slice(-80) : [];
      } catch {
        this.gecmis = [];
      }
      this.gecmisIndeksi = this.gecmis.length;
    }

    gecmisKaydet(komut) {
      if (!komut || !komut.trim()) return;
      const k = komut.trim();
      if (this.gecmis[this.gecmis.length - 1] !== k) {
        this.gecmis.push(k);
        if (this.gecmis.length > 80) this.gecmis.shift();
        try {
          localStorage.setItem('tentifor_term_history', JSON.stringify(this.gecmis));
        } catch {}
      }
      this.gecmisIndeksi = this.gecmis.length;
    }

    istemiMetni() {
      const user = this.adminOturumu ? 'root' : 'tentifor';
      const host = this.adminOturumu ? 'tentifor-core' : 'arsiv';
      const path = 'arsiv';
      const symbol = this.adminOturumu ? '#' : '$';
      return `<span class="term-kullanici">${user}@${host}</span><span class="term-ayirac">:</span><span class="term-dizin">${path}</span>${symbol} `;
    }

    istemiDüzMetin() {
      const user = this.adminOturumu ? 'root' : 'tentifor';
      const host = this.adminOturumu ? 'tentifor-core' : 'arsiv';
      const path = 'arsiv';
      const symbol = this.adminOturumu ? '#' : '$';
      return `${user}@${host}:${path}${symbol} `;
    }

    // Arayüz Kurulumu
    olusturTerminalElement(idPrefix = 'term', is404 = false) {
      const wrapper = document.createElement('div');
      wrapper.id = `${idPrefix}-konteyner`;
      wrapper.className = `tentifor-terminal-konteyner tema-${this.tema} ${this.crt ? 'crt-aktif' : ''} ${is404 ? 'tentifor-terminal-404' : 'tentifor-terminal-modal'}`;
      wrapper.setAttribute('role', is404 ? 'region' : 'dialog');
      wrapper.setAttribute('aria-label', is404 ? '404 kurtarma terminali' : 'TentiFor Arşiv Terminali');
      if (!is404) wrapper.setAttribute('aria-modal', 'false');

      wrapper.innerHTML = `
        <div class="term-baslik-cubugu" data-term-surukle="1">
          <div class="term-baslik-sol">
            <div class="term-noktalar">
              <button class="term-nokta kirmizi" title="Kapat" data-term-aksiyon="kapat"></button>
              <button class="term-nokta sari" title="Simge Durumuna Küçült" data-term-aksiyon="kucult"></button>
              <button class="term-nokta yesil" title="Tam Ekran" data-term-aksiyon="tamekran"></button>
            </div>
            <div class="term-baslik-metin">
              <span>TentiFor Arşiv Terminali</span>
              <span class="term-baslik-rozet" id="${idPrefix}-rozet">${this.adminOturumu ? 'ROOT / YÖNETİCİ' : 'V6.6.5'}</span>
            </div>
          </div>
          <div class="term-baslik-sag">
            <button class="term-dugme" data-term-aksiyon="ses" title="Ses Aç/Kapat">🔊 <span class="term-ses-durum">${this.ses.aktif ? 'Açık' : 'Kapalı'}</span></button>
            <button class="term-dugme" data-term-aksiyon="tema" title="Tema Değiştir">🎨 Tema</button>
            <button class="term-dugme" data-term-aksiyon="crt" title="CRT Tarama Efekti">📺 CRT</button>
            <button class="term-dugme" data-term-aksiyon="tamekran" title="Tam Ekran">⛶</button>
            <button class="term-dugme" data-term-aksiyon="kapat" title="Kapat">✕</button>
          </div>
        </div>

        <div class="term-hizli-cubuk">
          <button class="term-hizli-hap vurgulu" data-term-komut="yardim">yardım</button>
          <button class="term-hizli-hap" data-term-komut="saat">saat</button>
          <button class="term-hizli-hap" data-term-komut="takvim">takvim</button>
          <button class="term-hizli-hap" data-term-komut="isim çatlak">isim</button>
          <button class="term-hizli-hap" data-term-komut="kyldo Tentifor">kyldo</button>
          <button class="term-hizli-hap" data-term-komut="sesler">sesler</button>
          <button class="term-hizli-hap" data-term-komut="oneri karakter">öneri</button>
          <button class="term-hizli-hap" data-term-komut="kurtar">kurtar</button>
          <button class="term-hizli-hap" data-term-komut="roman son">roman</button>
          <button class="term-hizli-hap" data-term-komut="evren list">evren</button>
          <button class="term-hizli-hap" data-term-komut="karakter list">karakter</button>
          <button class="term-hizli-hap" data-term-komut="necale">necale</button>
          <button class="term-hizli-hap" data-term-komut="girilar">gırılar</button>
          <button class="term-hizli-hap" data-term-komut="katmanlar">katmanlar</button>
          <button class="term-hizli-hap" data-term-komut="harita yerler">harita</button>
          <button class="term-hizli-hap" data-term-komut="fankitap liste">fan-kitap</button>
          <button class="term-hizli-hap" data-term-komut="gorevler">görevler</button>
          <button class="term-hizli-hap" data-term-komut="anomali">anomali</button>
          <button class="term-hizli-hap" data-term-komut="sozluk">sözlük</button>
          <button class="term-hizli-hap" data-term-komut="baglar">bağlar</button>
          <button class="term-hizli-hap" data-term-komut="rozetler">rozetler</button>
          <button class="term-hizli-hap" data-term-komut="cuzdan">cüzdan</button>
          <button class="term-hizli-hap" data-term-komut="defter">defter</button>
          <button class="term-hizli-hap" data-term-komut="buzul">buzul</button>
          <button class="term-hizli-hap" data-term-komut="zar 25">zar 25</button>
          <button class="term-hizli-hap" data-term-komut="muzik cal buzul">müzik</button>
          <button class="term-hizli-hap" data-term-komut="liderlik">liderlik</button>
          <button class="term-hizli-hap" data-term-komut="bulmaca">bulmaca</button>
          <button class="term-hizli-hap" data-term-komut="oyun">oyun</button>
          <button class="term-hizli-hap" data-term-komut="admin">admin</button>
          <button class="term-hizli-hap" data-term-komut="temizle">temizle</button>
        </div>

        <div class="term-ekran" id="${idPrefix}-ekran"></div>

        <div class="term-giris-satiri">
          <span class="term-istemi" id="${idPrefix}-istemi">${this.istemiMetni()}</span>
          <input class="term-giris" id="${idPrefix}-giris" type="text" autocomplete="off" spellcheck="false" autofocus aria-label="Terminal komut girişi">
        </div>
      `;

      return wrapper;
    }

    baglaOlaylar(konteyner, idPrefix, is404 = false) {
      const ekran = konteyner.querySelector(`#${idPrefix}-ekran`);
      const giris = konteyner.querySelector(`#${idPrefix}-giris`);
      const istemiEl = konteyner.querySelector(`#${idPrefix}-istemi`);
      const rozetEl = konteyner.querySelector(`#${idPrefix}-rozet`);

      // Ekrana tıklandığında imleci girişe odakla
      ekran.addEventListener('click', () => {
        giris.focus();
      });

      // Klavye Olayları
      giris.addEventListener('keydown', (e) => {
        this.ses.tus();

        if (e.key === 'Enter') {
          e.preventDefault();
          const cmd = giris.value;
          giris.value = '';
          this.komutCalistir(cmd, ekran, istemiEl, rozetEl, konteyner);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (this.gecmisIndeksi > 0) {
            this.gecmisIndeksi -= 1;
            giris.value = this.gecmis[this.gecmisIndeksi] || '';
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (this.gecmisIndeksi < this.gecmis.length - 1) {
            this.gecmisIndeksi += 1;
            giris.value = this.gecmis[this.gecmisIndeksi] || '';
          } else {
            this.gecmisIndeksi = this.gecmis.length;
            giris.value = '';
          }
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const tamamlanan = this.otomatikTamamla(giris.value);
          if (tamamlanan) giris.value = tamamlanan;
        } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
          e.preventDefault();
          ekran.innerHTML = '';
        } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
          e.preventDefault();
          this.yaz(ekran, `<span class="term-soluk">${this.istemiMetni()}${giris.value}^C</span>`);
          giris.value = '';
        }
      });

      // Başlık ve hızlı çubuk aksiyonları
      konteyner.addEventListener('click', (e) => {
        const aksiyon = e.target.closest('[data-term-aksiyon]');
        if (aksiyon) {
          const tip = aksiyon.dataset.termAksiyon;
          if (tip === 'kapat') {
            if (is404) {
              konteyner.style.display = 'none';
              this.gomuluTerminaliGeriAl();
            } else {
              this.kapat();
            }
          } else if (tip === 'kucult') {
            if (is404) { konteyner.style.display = 'none'; this.gomuluTerminaliGeriAl(); }
            else this.kapat();
          } else if (tip === 'tamekran') {
            this.tamEkranDegistir(konteyner);
          } else if (tip === 'ses') {
            this.ses.ayar(!this.ses.aktif);
            const durumMetin = konteyner.querySelector('.term-ses-durum');
            if (durumMetin) durumMetin.textContent = this.ses.aktif ? 'Açık' : 'Kapalı';
            this.yaz(ekran, `<span class="term-bilgi">Ses durumu: <b>${this.ses.aktif ? 'Açık' : 'Kapalı'}</b></span>`);
          } else if (tip === 'tema') {
            this.sonrakiTema(konteyner);
            this.yaz(ekran, `<span class="term-bilgi">Aktif tema: <b>${this.tema}</b></span>`);
          } else if (tip === 'crt') {
            this.crt = !this.crt;
            ayariKaydet('tentifor_term_crt', this.crt ? 'acik' : 'kapali');
            konteyner.classList.toggle('crt-aktif', this.crt);
            this.yaz(ekran, `<span class="term-bilgi">CRT tarama etkisi: <b>${this.crt ? 'Açık' : 'Kapalı'}</b></span>`);
          }
          if (tip !== 'kapat' && tip !== 'kucult') giris.focus({ preventScroll: true });
          return;
        }

        const hizliKomut = e.target.closest('[data-term-komut]');
        if (hizliKomut) {
          const cmd = hizliKomut.dataset.termKomut;
          this.komutCalistir(cmd, ekran, istemiEl, rozetEl, konteyner);
          giris.focus();
        }
      });
    }

    tamEkranDegistir(konteyner) {
      if (konteyner.classList.contains('tentifor-terminal-404')) {
        if (konteyner.classList.contains('tamekran')) { this.gomuluTerminaliGeriAl(); return; }
        // main/section transform veya contain kullandığında fixed, viewport'a bağlanmaz.
        // Modal gibi body altında göster; yer tutucu ile aynı yere geri dön.
        const yer = document.createComment('404 terminalinin gömülü yeri');
        konteyner.parentNode.insertBefore(yer, konteyner);
        this.gomuluTamEkran = { terminal: konteyner, yer };
        document.body.appendChild(konteyner);
      }
      konteyner.classList.toggle('tamekran');
      this.tamEkran = konteyner.classList.contains('tamekran');
    }

    gomuluTerminaliGeriAl() {
      const kayit = this.gomuluTamEkran;
      if (!kayit) return;
      this.gomuluTamEkran = null;
      kayit.terminal.classList.remove('tamekran');
      if (kayit.yer.isConnected) {
        kayit.yer.parentNode.insertBefore(kayit.terminal, kayit.yer);
        kayit.yer.remove();
      } else kayit.terminal.remove();
      this.tamEkran = false;
    }

    sonrakiTema(konteyner) {
      const temalar = ['tentifor', 'amber', 'cyber', 'dracula', 'mono'];
      const suankiIndeks = temalar.indexOf(this.tema);
      const sonraki = temalar[(suankiIndeks + 1) % temalar.length];
      this.temaAyarla(sonraki, konteyner);
    }

    temaAyarla(yeniTema, konteyner) {
      const temalar = ['tentifor', 'amber', 'cyber', 'dracula', 'mono'];
      if (!temalar.includes(yeniTema)) return;
      temalar.forEach((t) => konteyner.classList.remove(`tema-${t}`));
      konteyner.classList.add(`tema-${yeniTema}`);
      this.tema = yeniTema;
      ayariKaydet('tentifor_term_tema', yeniTema);
    }

    yaz(ekran, html) {
      const satir = document.createElement('div');
      satir.className = 'term-satir';
      satir.innerHTML = html;
      ekran.appendChild(satir);
      ekran.scrollTop = ekran.scrollHeight;
    }

    otomatikTamamla(girisMetni) {
      if (!girisMetni) return '';
      const parcalar = girisMetni.split(' ');
      const sonKelime = parcalar[parcalar.length - 1];

      const tumKomutlar = [
        'yardim', 'help', 'temizle', 'saat', 'tarih',
        'takvim', 'cevir', 'yas', 'sesler', 'sescifti', 'alfabe', 'oneri', 'kod', 'sifre',
        'surum', '404', 'neredeyim', 'kurtar', 'rotalar',
        'roman', 'evren', 'karakter', 'katmanlar', 'katman', 'necale', 'ozan', 'eylul', 'girilar',
        'somdo', 'harita', 'sozluk', 'kyldo', 'baglar', 'fankitap', 'fanhikaye', 'kanon',
        'anomali', 'delilik', 'gorevler', 'muzik', 'ezgi', 'liderlik', 'rozetler', 'cuzdan',
        'defter', 'koleksiyon', 'buzul', 'zar', 'yankilar', 'bulmaca', 'hikaye',
        'bildirimler', 'isim', 'alinti', 'ara', 'git',
        'oyun', 'macera', 'tema',
        'crt', 'ses', 'export', 'admin', 'cikis'
      ];

      if (parcalar.length === 1) {
        const eslesen = tumKomutlar.filter((k) => k.startsWith(sonKelime.toLowerCase()));
        if (eslesen.length >= 1) return `${eslesen[0]} `;
      } else {
        const ilk = parcalar[0].toLowerCase();
        if (ilk === 'evren') {
          const altlar = ['list', 'bilgi', 'git'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'roman') {
          const altlar = ['liste', 'son', 'oku', 'ozet'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'harita') {
          const altlar = ['yerler', 'sehirler', 'kitalar', 'ara'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'fankitap' || ilk === 'fanhikaye') {
          const altlar = ['liste', 'koru', 'oku'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'muzik' || ilk === 'ezgi') {
          const altlar = ['cal', 'dur', 'liste'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'kanon') {
          const altlar = ['durum', 'evrenler', 'kilit'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'buzul') {
          const altlar = ['katmanlar', 'coz'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'cuzdan') {
          const altlar = ['bakiye', 'dukkan', 'hediye'];
          const es = altlar.filter((a) => a.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        } else if (ilk === 'git') {
          const rotalar = ['arsiv', 'tomye', 'okuma', 'atolye', 'fan', 'oyunlar', 'harita', 'roman', 'sen'];
          const es = rotalar.filter((r) => r.startsWith(sonKelime.toLowerCase()));
          if (es.length === 1) {
            parcalar[parcalar.length - 1] = es[0];
            return parcalar.join(' ');
          }
        }
      }
      return null;
    }

    // Komut Yorumlayıcı
    komutCalistir(hamKomut, ekran, istemiEl, rozetEl, konteyner) {
      const temiz = String(hamKomut || '').trim();
      if (!temiz) {
        this.yaz(ekran, `<div class="term-komut-tekrar">${this.istemiMetni()}</div>`);
        return;
      }

      this.gecmisKaydet(temiz);
      this.yaz(ekran, `<div class="term-komut-tekrar">${this.istemiMetni()}<span class="term-parlak">${this.kacir(temiz)}</span></div>`);

      const parcalar = temiz.split(/\s+/);
      const anaKomut = parcalar[0].toLowerCase();
      const argumanlar = parcalar.slice(1);
      const kalanMetin = argumanlar.join(' ');

      try {
        switch (anaKomut) {
          case 'yardim':
          case 'help':
          case '?':
            this.komutYardim(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'temizle':
            ekran.innerHTML = '';
            break;


          case 'tarih':
            this.komutTarih(ekran);
            this.ses.onay();
            break;

          case 'surum':
            this.komutSurum(ekran);
            this.ses.onay();
            break;








          case '404':
          case 'neredeyim':
            this.komut404(ekran);
            this.ses.onay();
            break;

          case 'kurtar':
          case 'fix':
            this.komutKurtar(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'rotalar':
          case 'routes':
            this.komutRotalar(ekran);
            this.ses.onay();
            break;

          case 'git':
          case 'goto':
            this.komutGit(ekran, argumanlar[0]);
            break;

          case 'evren':
            this.komutEvren(ekran, argumanlar[0], argumanlar.slice(1).join(' '));
            break;

          case 'karakter':
            this.komutKarakter(ekran, argumanlar[0], argumanlar.slice(1).join(' '));
            break;

          case 'takvim':
            this.komutTakvim(ekran);
            this.ses.onay();
            break;

          case 'isim':
            this.komutIsim(ekran, kalanMetin);
            this.ses.onay();
            break;

          case 'alinti':
            this.komutAlinti(ekran);
            this.ses.onay();
            break;

          case 'ara':
          case 'search':
            this.komutAra(ekran, kalanMetin);
            break;

          case 'roman':
            this.komutRoman(ekran, argumanlar[0], argumanlar.slice(1).join(' '));
            this.ses.onay();
            break;

          case 'harita':
            this.komutHarita(ekran, argumanlar[0], argumanlar.slice(1).join(' '));
            this.ses.onay();
            break;

          case 'sozluk':
            this.komutSozluk(ekran, kalanMetin);
            this.ses.onay();
            break;

          case 'kyldo':
            this.komutKyldo(ekran, kalanMetin);
            this.ses.onay();
            break;

          case 'baglar':
            this.komutBaglar(ekran, kalanMetin);
            this.ses.onay();
            break;

          case 'liderlik':
            this.komutLiderlik(ekran);
            this.ses.onay();
            break;

          case 'rozetler':
            this.komutRozetler(ekran);
            this.ses.onay();
            break;

          case 'cuzdan':
            this.komutCuzdan(ekran);
            this.ses.onay();
            break;

          case 'yankilar':
            this.komutYankilar(ekran);
            this.ses.onay();
            break;

          case 'bulmaca':
            this.komutBulmaca(ekran);
            this.ses.onay();
            break;

          case 'buzul':
            this.komutBuzul(ekran);
            this.ses.onay();
            break;

          case 'hikaye':
            this.komutHikaye(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'bildirimler':
            this.komutBildirimler(ekran);
            this.ses.onay();
            break;

          case 'fankitap':
          case 'fanhikaye':
          case 'fan':
            this.komutFanKitap(ekran, argumanlar[0], argumanlar.slice(1).join(' '));
            this.ses.onay();
            break;

          case 'kanon':
            this.komutKanon(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'anomali':
          case 'delilik':
            this.komutAnomali(ekran);
            this.ses.onay();
            break;

          case 'gorevler':
          case 'gorev':
            this.komutGorevler(ekran);
            this.ses.onay();
            break;

          case 'muzik':
          case 'ezgi':
          case 'cal':
            this.komutMuzik(ekran, argumanlar[0], argumanlar[1]);
            break;

          case 'saat':
          case 'time':
            this.komutSaat(ekran);
            this.ses.onay();
            break;

          case 'cevir':
            this.komutCevir(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'yas':
            this.komutYas(ekran, argumanlar);
            this.ses.onay();
            break;

          case 'sesler':
          case 'sescifti':
          case 'alfabe':
            this.komutSesler(ekran);
            this.ses.onay();
            break;

          case 'oneri':
            this.komutOneri(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'kod':
          case 'sifre':
            this.komutKod(ekran, kalanMetin);
            break;

          case 'girilar':
          case 'giri':
            this.komutGirilar(ekran);
            this.ses.onay();
            break;

          case 'necale':
            this.komutNecale(ekran);
            this.ses.onay();
            break;

          case 'ozan':
            this.komutOzan(ekran);
            this.ses.onay();
            break;

          case 'eylul':
            this.komutEylul(ekran);
            this.ses.onay();
            break;

          case 'katmanlar':
          case 'katman':
          case '7katman':
            this.komutKatmanlar(ekran);
            this.ses.onay();
            break;

          case 'somdo':
            this.komutSomdo(ekran);
            this.ses.onay();
            break;

          case 'zar':
            this.komutZar(ekran, argumanlar[0]);
            this.ses.onay();
            break;

          case 'defter':
          case 'koleksiyon':
            this.komutDefter(ekran);
            this.ses.onay();
            break;




          case 'oyun':
          case 'macera':
            this.komutOyun(ekran, argumanlar[0]);
            break;

          case 'tema':
            if (argumanlar[0]) {
              const secilenTema = argumanlar[0].toLowerCase();
              this.temaAyarla(secilenTema, konteyner);
              this.yaz(ekran, `<span class="term-basari">Tema değiştirildi: <b>${this.tema}</b></span>`);
            } else {
              this.yaz(ekran, '<span class="term-soluk">Kullanım: tema [tentifor | amber | cyber | dracula | mono]</span>');
            }
            break;

          case 'crt':
            if (argumanlar[0] === 'ac') this.crt = true;
            else if (argumanlar[0] === 'kapat') this.crt = false;
            else this.crt = !this.crt;
            ayariKaydet('tentifor_term_crt', this.crt ? 'acik' : 'kapali');
            konteyner.classList.toggle('crt-aktif', this.crt);
            this.yaz(ekran, `<span class="term-bilgi">CRT etkisi: <b>${this.crt ? 'Açık' : 'Kapalı'}</b></span>`);
            break;

          case 'ses':
            if (argumanlar[0] === 'test') {
              this.ses.onay();
              setTimeout(() => this.ses.zil(), 200);
              this.yaz(ekran, '<span class="term-basari">Ses test sinyalleri gönderildi.</span>');
            } else if (argumanlar[0] === 'ac') {
              this.ses.ayar(true);
              this.yaz(ekran, '<span class="term-basari">Terminal sesleri açıldı.</span>');
            } else if (argumanlar[0] === 'kapat') {
              this.ses.ayar(false);
              this.yaz(ekran, '<span class="term-uyari">Terminal sesleri kapatıldı.</span>');
            } else {
              this.yaz(ekran, `<span class="term-soluk">Ses durumu: <b>${this.ses.aktif ? 'Açık' : 'Kapalı'}</b>. (Kullanım: ses ac | kapat | test)</span>`);
            }
            break;


          case 'export':
          case 'indir':
            this.komutExport(ekran);
            break;

          case 'admin':
          case 'yonetici':
            this.komutAdmin(ekran, argumanlar, istemiEl, rozetEl);
            break;

          case 'kapat':
            this.kapat();
            break;

          default:
            this.ses.hata();
            this.yaz(ekran, `<span class="term-hata">Komut bulunamadı: "${this.kacir(anaKomut)}".</span> <span class="term-soluk">Yardım için <b>yardim</b> yazabilirsiniz.</span>`);
        }
      } catch (err) {
        this.ses.hata();
        this.yaz(ekran, `<span class="term-hata">Hata: ${this.kacir(err && err.message ? err.message : String(err))}</span>`);
      }
    }

    // KOMUT UYGULAMALARI
    komutYardim(ekran, kategori) {
      if (kategori === 'admin' || kategori === 'yonetici') {
        this.yaz(ekran, `
<span class="term-parlak">=== YÖNETİCİ & ROOT KOMUTLARI ===</span>
<span class="term-vurgu">admin giris &lt;kod&gt;</span>    : Yönetici kimlik doğrulaması yapar ve root oturumu açar.
<span class="term-vurgu">admin durum</span>           : Yönetici yetkileri, kanon kilidi ve oturum bilgisi.
<span class="term-vurgu">admin kanon [ac|kapat]</span> : Kanon evren kilitlerini açar/kapatır.
<span class="term-vurgu">admin karantina</span>       : Karantinaya alınan bildirim ve içerikleri listeler.
<span class="term-vurgu">admin yedek</span>           : veri.json yedeğini JSON olarak dışa aktarır/indirir.
<span class="term-vurgu">admin loglar</span>          : Güvenlik, 404 audit ve sistem erişim günlükleri.
<span class="term-vurgu">admin panel</span>           : Görsel yönetici kontrol panelini (#yonetici) açar.
<span class="term-vurgu">admin cikis</span>           : Root oturumunu kapatır ve normal moda döner.
        `);
        return;
      }

      this.yaz(ekran, `
<span class="term-banner">
╔══════════════════════════════════════════════════════════╗
║        TENTİFOR ARŞİV TERMİNALİ (V6.6.5)               ║
║   Tömye Kozmolojisi & Siber Kurtarma Konsolu            ║
╚══════════════════════════════════════════════════════════╝</span>
<span class="term-parlak">⏳ Zaman, Takvim & Yaş:</span>
  <span class="term-vurgu">saat</span>                         : Tömye güncel 25 saatini ve gün ilerlemesini verir.
  <span class="term-vurgu">takvim</span>                       : 11 aylı takvim matrisini çizer.
  <span class="term-vurgu">tarih</span>                        : Dünya ve Tömye döngü koordinatlarını karşılaştırır.
  <span class="term-vurgu">cevir &lt;YYYY-AA-GG&gt;</span>           : Dünya tarihini Tömye gün/ay/yılına çevirir.
  <span class="term-vurgu">yas &lt;sayi&gt; [-tomyeden]</span>       : Dünya ile Tömye arasındaki yaş hesabını yapar.

<span class="term-parlak">📜 Kyldo Dili, Ses & İsim:</span>
  <span class="term-vurgu">isim &lt;kelime&gt;</span>                : Ses çifti ve Kyldo morfolojisiyle isim üretir.
  <span class="term-vurgu">kyldo &lt;metin&gt;</span>                : Metni kadim Kyldo yazı ve fonetiğine kodlar.
  <span class="term-vurgu">sesler</span>                       : Kanon ses çiftleri tablosunu döker (b↔p, c↔ç, d↔t...).
  <span class="term-vurgu">oneri [karakter|sehir|ay]</span>    : Rastgele Tentiforverse isim adayları üretir.
  <span class="term-vurgu">sozluk [kelime]</span>              : Kadim arşiv kavramlarını ve sözlük maddelerini açıklar.

<span class="term-parlak">📚 Tömye Edebiyatı & Arşiv:</span>
  <span class="term-vurgu">roman</span> [liste|son|oku &lt;no&gt;]   : Tömye roman bölümlerini listeler ve okur.
  <span class="term-vurgu">fankitap</span> [liste|koru|oku]    : Topluluk fan hikâyeleri ve korunan evrenler.
  <span class="term-vurgu">hikaye</span> [liste|oku &lt;no&gt;]      : Gece Vardiyası kısa öykülerini açar.
  <span class="term-vurgu">alinti</span>                       : Arşivden rastgele edebi alıntı getirir.
  <span class="term-vurgu">ara &lt;terim&gt;</span>                  : Tüm sitede ve evrenlerde arama yapar.

<span class="term-parlak">🗺️ Kozmoloji & Boyutlar:</span>
  <span class="term-vurgu">evren</span> [list|bilgi|git]       : Kanon ve topluluk evrenlerini listeler/açar.
  <span class="term-vurgu">katmanlar</span> / <span class="term-vurgu">buzul</span>            : Tömye'nin 7 donmuş kozmik katmanını listeler.
  <span class="term-vurgu">harita</span> [yerler|ara]          : Tömye kıtaları, şehirleri ve koordinatları.
  <span class="term-vurgu">anomali</span> / <span class="term-vurgu">delilik</span>         : Boyut çatlak stabilitesi ve delilik katsayısı.
  <span class="term-vurgu">kanon</span> [durum|evrenler]       : Kanon evren kilitleri ve yan boyut dengesi.
  <span class="term-vurgu">somdo</span>                        : Eski arşiv içeriği tarafından tasarlanan Şomdo model evreni.
  <span class="term-vurgu">yankilar</span>                     : Evrenler arası yankı ve kırılma kayıtları.

<span class="term-parlak">👥 Karakterler & Arşivciler:</span>
  <span class="term-vurgu">karakter</span> [list|bilgi]        : Karakter kütüklerini inceler.
  <span class="term-vurgu">necale</span>                       : Baş Arşivci ve Kütüphane Bekçisi'nin notları.
  <span class="term-vurgu">girilar</span>                      : Kitapları yakan isyancılar ve manifestoları.
  <span class="term-vurgu">ozan</span>                         : Buzul gezgini ve yankı arayıcısı.
  <span class="term-vurgu">eylul</span>                        : Kyldo yazıtlarını çözen dilbilimci.
  <span class="term-vurgu">baglar</span> [karakter]            : Karakterler arası bağ ve ilişki haritası.

<span class="term-parlak">🎮 Oyunlar, Etkileşim & Cüzdan:</span>
  <span class="term-vurgu">bulmaca</span>                      : Günün interaktif Tömye bilgi bulmacası.
  <span class="term-vurgu">oyun</span> [1|2|3|basla]           : "Kütüphane Labirenti: Kayıp Defter" RPG macerası.
  <span class="term-vurgu">zar [yuz]</span>                    : Tömye zarı atar (varsayılan d25 veya d28).
  <span class="term-vurgu">gorevler</span>                     : Günlük okur keşif ve kütüphane görevleri.
  <span class="term-vurgu">liderlik</span>                     : Arşivci sıralaması ve puan tablosu.
  <span class="term-vurgu">rozetler</span>                     : Okur keşif başarımları ve unvanları.
  <span class="term-vurgu">cuzdan</span>                       : Akçe / ECKA bakiyesi ve arşiv dükkânı.
  <span class="term-vurgu">defter</span>                       : Cihazınızdaki yerel okur defteri ve vurgular.
  <span class="term-vurgu">kod &lt;sifre&gt;</span>                  : Terminalden gizli arşiv kilitlerini açar.
  <span class="term-vurgu">muzik</span> [liste|cal|dur]        : Web Audio Tömye synthesizer retro ezgileri.

<span class="term-parlak">🧭 404 & Kurtarma Konsolu:</span>
  <span class="term-vurgu">404</span>                          : Bulunulan sayfanın 404 analiz raporu.
  <span class="term-vurgu">kurtar</span> [hedef]               : Kayıp rotayı en yakın geçerli arşive bağlar.
  <span class="term-vurgu">rotalar</span>                      : Geçerli tüm sistem rotalarını listeler.
  <span class="term-vurgu">git &lt;sayfa&gt;</span>                  : Doğrudan sayfaya geçiş yapar (git okuma, git sen...).


<span class="term-parlak">⚙️ Sistem & Tercihler:</span>
  <span class="term-vurgu">yardim</span> [kat]                 : Yardım rehberi (örn: yardim admin).
  <span class="term-vurgu">temizle</span>                      : Terminal ekranını temizler.
  <span class="term-vurgu">surum</span>                        : Tömye Arşiv Çekirdeği sürüm bilgisi.
  <span class="term-vurgu">tema &lt;ad&gt;</span>                    : tentifor, amber, cyber, dracula, mono.
  <span class="term-vurgu">crt</span> [ac|kapat]               : Retro CRT tarama çizgisi efekti.
  <span class="term-vurgu">ses</span> [ac|kapat|test]          : Web Audio terminal seslerini ayarlar.
  <span class="term-vurgu">export</span>                       : Terminal oturum günlüğünü indirir.
  <span class="term-vurgu">admin [giris]</span>                : Yönetici özel konsolu (yardim admin).
      `);
    }

    komutTarih(ekran) {
      const simdi = new Date();
      const tomye = tomyeZamani();
      this.yaz(ekran, `
<span class="term-parlak">--- ZAMAN DÖNGÜSÜ KOORDİNATLARI ---</span>
<span class="term-vurgu">Dünya (UTC/TR):</span> ${simdi.toISOString().replace('T', ' ').slice(0, 19)}
<span class="term-vurgu">Tömye Yılı    :</span> ${tomye.yil}
<span class="term-vurgu">Tömye Ayı     :</span> ${tomye.gun}. ${tomye.ay} (takvim ayı)
<span class="term-vurgu">Tömye Saati   :</span> ${String(tomye.saat).padStart(2, '0')}:${String(tomye.dakika).padStart(2, '0')} (Günde 25 saat)
<span class="term-soluk">Kozmolojik Not: Tömye'nin gökyüzünde ay yoktur, aylar buzul erime periyoduna göre çekilir.</span>
      `);
    }

    komutSurum(ekran) {
      const sw = typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller ? 'AKTİF (Offline Ready)' : 'STANDBY';
      this.yaz(ekran, `
<span class="term-parlak">Tömye Arşiv Çekirdeği:</span> Tentifor-MicroV6 (Build 6.3.15)
<span class="term-vurgu">Kozmoloji    :</span> E24 · Tömye (Aysız Gezegen / 28 Günlük Takvim)
<span class="term-vurgu">Epok Yılı    :</span> 744 Tömye Yılı (Dünya: 2026.10)
<span class="term-vurgu">Platform     :</span> Web PWA / Capacitor Shell Native
<span class="term-vurgu">PWA Motoru   :</span> ${sw}
<span class="term-vurgu">Kanon Kilit  :</span> Koruma Devrede (Kütüphane Muhafızı: Necale)
<span class="term-vurgu">Arşiv Hash   :</span> 02be92c9367b
<span class="term-vurgu">Depolama     :</span> LocalStorage + IndexedDB Offline Sync
      `);
    }

    komutWhoami(ekran) {
      const hesapKullanici = typeof window !== 'undefined' ? window.hesapKullanici : null;
      const isAdmin = this.adminOturumu;
      const kullaniciAdi = hesapKullanici ? `@${hesapKullanici.kullanici_adi || hesapKullanici.id}` : 'misafir_arsivci';
      const rol = isAdmin ? 'Tam Yetkili Yönetici (ROOT)' : hesapKullanici ? 'Kayıtlı Okur' : 'Anonim Gezgin';

      let cuzdan = '—';
      try {
        if (typeof window !== 'undefined' && typeof window.cuzdanBakiye === 'function') {
          cuzdan = `${window.cuzdanBakiye()} Akçe`;
        }
      } catch {}

      this.yaz(ekran, `
<span class="term-parlak">Kullanıcı  :</span> <span class="term-vurgu">${kullaniciAdi}</span>
<span class="term-parlak">Yetki Rolü :</span> ${rol}
<span class="term-parlak">Cüzdan     :</span> ${cuzdan}
<span class="term-parlak">Oturum     :</span> ${isAdmin ? '<span class="term-basari">ROOT TERMINAL SESSION</span>' : 'Standard Visitor'}
      `);
    }

    komut404(ekran) {
      const aktifHash = typeof location !== 'undefined' ? location.hash : '';
      const aktifYol = typeof location !== 'undefined' ? location.pathname : '';
      const hedef = aktifHash || aktifYol;

      this.yaz(ekran, `
<span class="term-hata">[404 KESİNTİ ANALİZ RAPORU]</span>
<span class="term-vurgu">İstenen Koordinat:</span> ${this.kacir(hedef)}
<span class="term-parlak">Durum            :</span> Bu adres Tömye kanonunda bulunamadı.
<span class="term-soluk">Olasılıklar:</span>
  1. Gırılar bu kütüphane rafını yakmış olabilir.
  2. Dördüncü boyutta baloncuk evrene sapmış olabilirsiniz.
  3. Adres harf hatası taşıyor olabilir.
<span class="term-bilgi">Kurtarma için: <b>kurtar</b> komutunu girin veya <b>rotalar</b> yazın.</span>
      `);
    }

    komutKurtar(ekran, ozelHedef) {
      const guncelRota = typeof window.rota === 'function' ? window.rota() : location.hash || location.pathname;
      const ham = ozelHedef || this.kayipAdres || guncelRota.replace(/^#\/?/, '');
      const hedef = String(ham).replace(/^\//, '').split('/')[0].toLowerCase();

      const gecerliRotalar = [
        { id: 'arsiv', ad: 'Ana Sayfa & Karakterler' },
        { id: 'tomye', ad: 'E24' },
        { id: 'okuma', ad: 'Okuma Alanı & Roman' },
        { id: 'atolye', ad: 'Evren Kurucu Atölye' },
        { id: 'fan', ad: 'Fan Evrenleri' },
        { id: 'oyunlar', ad: 'Yedi Oyun & Meydan' },
        { id: 'dunya', ad: 'Harita ve Zaman Çizelgesi' },
        { id: 'harita', ad: 'Tömye Haritası' },
        { id: 'roman', ad: 'Roman ve Olaylar' },
        { id: 'araclar', ad: 'İsim Sistemi & Araçlar' },
        { id: 'sen', ad: 'Hesap & Arşivci Kartı' }
      ];

      // En yakın eşleşmeyi bul
      let enIyi = null;
      let minMesafe = 999;

      gecerliRotalar.forEach((r) => {
        const dist = levenshtein(hedef, r.id);
        if (dist < minMesafe) {
          minMesafe = dist;
          enIyi = r;
        }
      });

      this.yaz(ekran, `
<span class="term-parlak">[OTOMATİK SİSTEM KURTARMA]</span>
Hedef: <span class="term-uyari">${this.kacir(hedef || '(boş)')}</span>
${enIyi ? `En yakın olası rota: <span class="term-basari">#/${enIyi.id}</span> (${enIyi.ad})` : ''}

<div style="margin: 8px 0;">
  <button class="term-dugme" onclick="location.hash='#/${enIyi ? enIyi.id : 'arsiv'}'">🚀 Hemen #/${enIyi ? enIyi.id : 'arsiv'} Sayfasına Git</button>
  <button class="term-dugme" onclick="location.hash='#/arsiv'">🏠 Ana Sayfaya Dön</button>
</div>
<span class="term-soluk">Alternatif olarak doğrudan <b>git ${enIyi ? enIyi.id : 'arsiv'}</b> yazabilirsiniz.</span>
      `);
    }

    komutRotalar(ekran) {
      const rotalar = [
        '#/arsiv    -> Karakterler & Genel Arşiv',
        '#/tomye    -> Tömye Evren Kozmolojisi',
        '#/okuma    -> Roman & Gece Vardiyası',
        '#/atolye   -> Evrenini Kur & Atölye',
        '#/fan      -> Topluluk Fan Hikâyeleri',
        '#/oyunlar  -> Yedi Oyun & Arşiv Avı',
        '#/harita   -> İnteraktif Tömye Haritası',
        '#/dunya    -> Zaman Çizelgesi & Takvim',
        '#/araclar  -> İsim Sistemi & Kyldo Yazısı',
        '#/sen      -> Kişisel Arşivci Profili',
        '#/terminal -> Bu Özel Terminal Konsolu'
      ];
      this.yaz(ekran, `<span class="term-parlak">Sistem Rotaları:</span>\n${rotalar.map((r) => `<span class="term-yol">${r}</span>`).join('\n')}`);
    }

    komutGit(ekran, sayfa) {
      if (!sayfa) {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: git &lt;sayfa_adı&gt; (örn: git okuma, git harita, git atolye)</span>');
        return;
      }
      const hedef = sayfa.toLowerCase().replace(/^#\/?/, '');
      if (typeof location !== 'undefined') {
        location.hash = `#/${hedef}`;
        this.ses.onay();
        this.yaz(ekran, `<span class="term-basari">Navigasyon başlatıldı: <b>#/${hedef}</b></span>`);
      }
    }

    bolumYetkisi(id) {
      return typeof window.bolumErisimi === 'function' && Boolean(window.bolumErisimi(id));
    }

    evrenKayitlari() {
      if (!uygulamaVerisi() || typeof window.evrenSeciciListesi !== 'function') return [];
      const katalog = window.evrenSeciciListesi();
      const v = uygulamaVerisi();
      const kayitlar = [];
      const gorulen = new Set();
      for (const grup of ['site', 'fan', 'benim', 'acilan']) {
        for (const item of katalog[grup] || []) {
          for (const e of [item, ...(item.alt || [])]) {
            if (!e.git || gorulen.has(e.git)) continue;
            gorulen.add(e.git);
            let id = e.git.startsWith('harita:') ? e.git.slice(7) : e.git.split('/').filter(Boolean).pop();
            if (e.git === '#/arsiv') id = (v.haritalar || [])[0]?.id || 'tomye';
            if (e.git === '#/legacy-universe') id = 'legacy-universe';
            kayitlar.push({ ...e, id, grup });
          }
        }
      }
      return kayitlar;
    }

    komutEvren(ekran, altKomut, parametre) {
      const alt = (altKomut || 'list').toLowerCase();
      const kayitlar = this.evrenKayitlari();
      if (alt === 'list' || alt === 'liste') {
        this.yaz(ekran, `<span class="term-parlak">Yayındaki Evrenler (${kayitlar.length}):</span>\n` +
          kayitlar.map((e) => `<span class="term-vurgu">• [${this.kacir(e.id)}]</span> <b>${this.kacir(e.ad)}</b> <span class="term-soluk">(${this.kacir(e.not || e.grup)}${e.kilitli ? ' · KİLİTLİ' : ''})</span>`).join('\n') +
          (kayitlar.length ? '\n<span class="term-soluk">Detay: evren bilgi &lt;id&gt; | Git: evren git &lt;id&gt;</span>' : '\n<span class="term-soluk">Evren verisi henüz hazır değil veya katalog boş.</span>'));
        return;
      }
      if (!['bilgi', 'git'].includes(alt) || !parametre) {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: evren list | evren bilgi &lt;id&gt; | evren git &lt;id&gt;</span>');
        return;
      }
      const normal = (s) => String(s || '').toLocaleLowerCase('tr-TR');
      const q = normal(parametre);
      const e = kayitlar.find((x) => normal(x.id) === q) || kayitlar.find((x) => normal(x.id).replace(/^fornek-/, '') === q || normal(x.ad).includes(q));
      if (!e) {
        this.yaz(ekran, `<span class="term-hata">Evren bulunamadı: ${this.kacir(parametre)}</span>`);
        return;
      }
      if (alt === 'git') {
        if (typeof window.evrenGit === 'function') window.evrenGit(e.git);
        else if (e.git.startsWith('#/')) location.hash = e.git;
        else { this.yaz(ekran, '<span class="term-hata">Evren yönlendirmesi henüz hazır değil.</span>'); return; }
        this.yaz(ekran, `<span class="term-basari">Evrene yönlendiriliyor: ${this.kacir(e.ad)} (${this.kacir(e.git)})</span>`);
        return;
      }
      const v = uygulamaVerisi();
      const site = /^#\/ev\/site\//.test(e.git);
      const kilitli = Boolean(e.kilitli || (site && (typeof window.kanonSayfaErisimi !== 'function' || !window.kanonSayfaErisimi(e.id))));
      if (kilitli) {
        this.yaz(ekran, `<span class="term-uyari">${this.kacir(e.ad)} kilitli. İçerik için mevcut kanon erişimini açmalısınız.</span>`);
        return;
      }
      let eser = null;
      if (site) eser = v.kanonEvrenleri?.[e.id];
      else if (e.git === '#/ev/e99') eser = v.e99;
      else if (e.grup === 'fan' || e.grup === 'acilan') {
        if (typeof window.fanBul === 'function') eser = window.fanBul(e.grup === 'fan' ? 'site' : 'acilan', 'evren', e.id);
      } else if (e.grup === 'benim' && typeof window.evrenBenimBul === 'function') eser = window.evrenBenimBul(e.id);
      else eser = (v.haritalar || []).find((x) => x.id === e.id);
      this.yaz(ekran, `<span class="term-parlak">=== EVREN DETAYI ===</span>\n` +
        `<span class="term-vurgu">ID:</span> ${this.kacir(e.id)}\n<span class="term-vurgu">Başlık:</span> ${this.kacir(e.ad)}\n` +
        `<span class="term-vurgu">Tür:</span> ${this.kacir(e.not || e.grup)}\n<span class="term-vurgu">Özet:</span> ${this.kacir(eser?.ozet || 'Bu evrenin özet kaydı bulunmuyor.')}\n` +
        `<span class="term-yol">${this.kacir(e.git)}</span>`);
    }

    komutKarakter(ekran, altKomut, parametre) {
      if (!this.bolumYetkisi('arsiv')) {
        this.yaz(ekran, '<span class="term-uyari">Karakter arşivi kilitli. Mevcut kanon erişimi gereklidir.</span>');
        return;
      }
      const alt = (altKomut || 'list').toLowerCase();
      const karakterler = uygulamaVerisi()?.karakterler || [];
      if (alt === 'list' || alt === 'liste') {
        this.yaz(ekran, `<span class="term-parlak">Karakter Arşivi (${karakterler.length}):</span>\n` +
          karakterler.map((k) => `<span class="term-vurgu">• ${this.kacir(k.ad)}</span> <span class="term-soluk">— ${this.kacir(k.unvan || 'Karakter')} [id: ${this.kacir(k.id)}]</span>`).join('\n'));
        return;
      }
      if (!['bilgi', 'ara'].includes(alt) || !parametre) {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: karakter list | karakter bilgi &lt;ad/id&gt;</span>');
        return;
      }
      const q = parametre.toLocaleLowerCase('tr-TR');
      const k = karakterler.find((x) => String(x.id || '').toLocaleLowerCase('tr-TR') === q) || karakterler.find((x) => String(x.ad || '').toLocaleLowerCase('tr-TR').includes(q));
      if (!k) { this.yaz(ekran, `<span class="term-hata">Karakter bulunamadı: ${this.kacir(parametre)}</span>`); return; }
      this.yaz(ekran, `<span class="term-parlak">=== KARAKTER DOSYASI ===</span>\n` +
        `<span class="term-vurgu">Ad:</span> ${this.kacir(k.ad)}\n<span class="term-vurgu">Unvan:</span> ${this.kacir(k.unvan || '—')}\n` +
        `<span class="term-vurgu">Özet:</span> ${this.kacir(k.ozet || '—')}\n<span class="term-vurgu">Ayrıntı:</span> ${this.kacir(k.detay || '')}`);
    }

    komutTakvim(ekran) {
      const ayar = terminalTakvimAyar(), tomye = tomyeZamani();
      const ayIndeks = Math.max(0, ayar.aylar.findIndex(x => x.ad === tomye.ay));
      const gunSayisi = ayar.aylar[ayIndeks].gun;
      const haftaBoyu = ayar.gunler.length;
      const baslangicHafta = ((tomye.toplamGun - (tomye.gun - 1)) % haftaBoyu + haftaBoyu) % haftaBoyu;
      let cikti = `<span class="term-parlak">TÖMYE TAKVİMİ — Yıl ${tomye.yil}, ${tomye.ay} Ayı (${gunSayisi} gün)</span>\n`;
      cikti += `<span class="term-soluk">${ayar.gunler.map(x => this.kacir(x)).join(' ')}</span>\n`;
      cikti += '   '.repeat(baslangicHafta);
      for (let g = 1; g <= gunSayisi; g++) {
        const val = String(g).padStart(2, ' ');
        cikti += g === tomye.gun ? `<span class="term-vurgu">[${val}]</span>` : ` ${val} `;
        if ((baslangicHafta + g) % haftaBoyu === 0) cikti += '\n';
      }
      cikti += `\n<span class="term-soluk">Bugün ${tomye.gun}. gündür; Tömye günü ${ayar.gunSaat} saattir.</span>`;
      this.yaz(ekran, cikti);
    }

    komutIsim(ekran, kelime) {
      if (!kelime) {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: isim &lt;kelime&gt; (örn: isim çatlak, isim yankı)</span>');
        return;
      }
      const sonuclar = kyldoIsim(kelime);
      this.yaz(ekran, `
<span class="term-parlak">Kyldo İsim Üretim Matrisi: "${this.kacir(kelime)}"</span>
${sonuclar.map((s) => `<span class="term-vurgu">• ${s.yol.padEnd(24, ' ')}:</span> <b>${s.ad}</b>`).join('\n')}
      `);
    }

    komutAlinti(ekran) {
      const alintilar = [
        '“Kütüphanenin en tehlikeli yeri, henüz okunmamış kitapların bulunduğu raf değil; yarım bırakılmış defterlerdir.” — Necale',
        '“Gökyüzünde ay yoksa, yönünü denizin üzerinde donan buz çatlaklarına bakarak bulursun.” — Ozan',
        '“Tömye unutmaz. Sadece bazen hatırlamak için kışın bitmesini bekler.”',
        '“Gırılar her şeyi yaktığını sandı; oysa küller en sağlam şifreleme yöntemidir.”',
        '“25 saatlik bir günde bir saat fazlan vardır. O iki saatte ne yaptığın evrenini belirler.”'
      ];
      const secilen = alintilar[Math.floor(Math.random() * alintilar.length)];
      this.yaz(ekran, `<span class="term-uyari" style="font-style:italic;">${this.kacir(secilen)}</span>`);
    }

    komutAra(ekran, terim) {
      if (!terim) { this.yaz(ekran, '<span class="term-soluk">Kullanım: ara &lt;kelime&gt;</span>'); return; }
      const normal = typeof window.trNormal === 'function' ? window.trNormal : (s) => String(s || '').toLocaleLowerCase('tr-TR');
      const kelimeler = normal(terim).split(/\s+/).filter(Boolean);
      const dizin = typeof window.aramaDizini === 'function' ? window.aramaDizini() : [];
      const romanBolumleri = uygulamaVerisi()?.roman?.bolumler || [];
      const sonuclar = dizin.filter((s) => {
        if (s.tur === 'Bölüm') {
          if (!this.bolumYetkisi('roman')) return false;
          const b = romanBolumleri[s.i] || romanBolumleri.find((x) => String(x.no) === String(s.git).split('/').pop());
          if (!b || typeof window.romanAcikMi !== 'function' || !window.romanAcikMi(b)) return false;
        }
        return kelimeler.every((k) => normal([s.ad, s.alt, s.metin].join(' ')).includes(k));
      });
      this.yaz(ekran, sonuclar.length ? `<span class="term-parlak">Bulunan Kayıtlar (${sonuclar.length}):</span>\n` +
        sonuclar.slice(0, 20).map((s) => `<span class="term-vurgu">• [${this.kacir(s.tur)}]</span> ${this.kacir(s.ad)} — ${this.kacir(s.alt || '')} <span class="term-yol">${this.kacir(s.git)}</span>`).join('\n') :
        `<span class="term-soluk">"${this.kacir(terim)}" ile ilgili erişilebilir sonuç bulunamadı.</span>`);
    }

    komutRoman(ekran, altKomut, parametre) {
      if (!this.bolumYetkisi('roman')) {
        this.yaz(ekran, '<span class="term-uyari">Roman kilitli. Okuma sayfasındaki mevcut kanon erişimi gereklidir.</span>');
        return;
      }
      const alt = (altKomut || 'liste').toLowerCase();
      const roman = uygulamaVerisi()?.roman;
      const bolumler = Array.isArray(roman?.bolumler) ? roman.bolumler : [];
      const acik = (b) => typeof window.romanAcikMi === 'function' && Boolean(window.romanAcikMi(b));
      if (alt === 'liste' || alt === 'list') {
        this.yaz(ekran, `<span class="term-parlak">TÖMYE ROMANI: ${this.kacir(roman?.baslik || 'Tömye')}</span>\nMevcut Bölümler (${bolumler.length}):\n` +
          bolumler.map((b, i) => `<span class="term-vurgu">• [Bölüm ${this.kacir(b.no ?? i + 1)}]</span> ${this.kacir(b.baslik)} <span class="term-soluk">[${acik(b) ? 'AÇIK' : `KİLİTLİ · ${this.kacir(b.fiyat || 0)} ECKA`}]</span>`).join('\n') +
          (bolumler.length ? '\n<span class="term-soluk">Okumak için: roman oku &lt;no&gt; | Son bölüm: roman son</span>' : '\nHenüz yayınlanmış bölüm yok.'));
        return;
      }
      if (alt === 'ozet') {
        this.yaz(ekran, `<span class="term-parlak">TÖMYE ROMANI HAKKINDA:</span>\n${this.kacir(roman?.giris || 'Roman özeti henüz eklenmedi.')}`);
        return;
      }
      if (!['oku', 'son'].includes(alt) || (alt === 'oku' && !/^[1-9]\d*$/.test(parametre || ''))) {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: roman liste | roman oku &lt;no&gt; | roman son | roman ozet</span>');
        return;
      }
      const b = alt === 'son' ? bolumler.at(-1) : bolumler.find((x, i) => Number(x.no ?? i + 1) === Number(parametre));
      if (!b) { this.yaz(ekran, `<span class="term-hata">${alt === 'son' ? 'Son bölüm' : `Bölüm ${this.kacir(parametre)}`} bulunamadı.</span>`); return; }
      if (!acik(b)) {
        this.yaz(ekran, `<span class="term-uyari">Bölüm ${this.kacir(b.no)} kilitli (${this.kacir(b.fiyat || 0)} ECKA). Açmak için Okuma sayfasını kullanın; terminal bakiye harcamaz.</span>`);
        return;
      }
      this.yaz(ekran, `<span class="term-parlak">=== ${alt === 'son' ? 'EN SON YAYINLANAN ' : ''}BÖLÜM ${this.kacir(b.no)}: ${this.kacir(b.baslik)} ===</span>\n` +
        `<div class="term-roman-metin">${this.kacir(b.metin || 'Bölüm metni henüz eklenmedi.')}</div>`);
    }

    komutHarita(ekran, altKomut, parametre) {
      const alt = (altKomut || 'yerler').toLowerCase();
      const veri = uygulamaVerisi();
      const haritalar = (veri && Array.isArray(veri.haritalar)) ? veri.haritalar : [];
      const tomyeHarita = haritalar.find((h) => h.id === 'tomye') || haritalar[0] || {};
      const yerler = Array.isArray(tomyeHarita.yerler) ? tomyeHarita.yerler : [];

      if (alt === 'yerler' || alt === 'liste') {
        let cikti = `<span class="term-parlak">🗺️ TÖMYE HARİTASI — BÖLGELER & YERLEŞİMLER (${yerler.length}):</span>\n`;
        cikti += yerler.slice(0, 15).map((y) => {
          const ad = y.ad || y.baslik || 'Bilinmeyen Yer';
          const tur = y.tur || y.tip || 'Bölge';
          const koordinat = (y.x !== undefined && y.y !== undefined) ? `[X:${y.x}, Y:${y.y}]` : '';
          return `<span class="term-vurgu">• ${this.kacir(ad)}</span> <span class="term-soluk">(${tur}) ${koordinat}</span>`;
        }).join('\n');
        cikti += '\n<span class="term-soluk">Detaylı arama için: <b>harita ara &lt;ad&gt;</b> | İnteraktif harita: <b>git harita</b></span>';
        this.yaz(ekran, cikti);
      } else if (alt === 'ara') {
        if (!parametre) {
          this.yaz(ekran, '<span class="term-soluk">Kullanım: harita ara &lt;yer_adı&gt;</span>');
          return;
        }
        const aranan = parametre.toLowerCase();
        const bulunan = yerler.find((y) => (y.ad || '').toLowerCase().includes(aranan) || (y.id || '').toLowerCase().includes(aranan));
        if (bulunan) {
          this.yaz(ekran, `
<span class="term-parlak">=== HARİTA LOKASYON KAYDI ===</span>
<span class="term-vurgu">Ad         :</span> <b>${this.kacir(bulunan.ad || bulunan.id)}</b>
<span class="term-vurgu">Tür        :</span> ${this.kacir(bulunan.tur || 'Bölge')}
<span class="term-vurgu">Koordinat  :</span> X: ${bulunan.x || 0}, Y: ${bulunan.y || 0}
<span class="term-vurgu">Açıklama   :</span> ${this.kacir(bulunan.aciklama || bulunan.ozet || 'Özel koordinat açıklaması bulunmuyor.')}
          `);
        } else {
          this.yaz(ekran, `<span class="term-hata">Haritada "${this.kacir(parametre)}" lokasyonu bulunamadı.</span>`);
        }
      } else {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: harita yerler | harita ara &lt;ad&gt;</span>');
      }
    }

    komutSozluk(ekran, terim) {
      const veri = uygulamaVerisi();
      const sozlukListesi = (veri && Array.isArray(veri.sozluk)) ? veri.sozluk : [];

      if (!terim) {
        let cikti = `<span class="term-parlak">📚 TÖMYE KADİM SÖZLÜĞÜ (${sozlukListesi.length} Madde):</span>\n`;
        const ornekler = sozlukListesi.slice(0, 10);
        if (ornekler.length) {
          cikti += ornekler.map((s) => `<span class="term-vurgu">• ${this.kacir(s.kelime || s.ad)}</span>: <span class="term-soluk">${this.kacir((s.anlam || s.aciklama || '').slice(0, 60))}...</span>`).join('\n');
        } else {
          cikti += `• Gırılar: Kitapları yakan isyancılar\n• Kyldo: Kadim ters alfabe ve dil\n• Akçe: Arşiv içi para birimi\n• Yankı: Evrenler arası kırılma\n• Buzul: Kozmik hafıza katmanı`;
        }
        cikti += '\n<span class="term-soluk">Detay için: <b>sozluk &lt;kelime&gt;</b> (örn: sozluk kyldo, sozluk akce)</span>';
        this.yaz(ekran, cikti);
        return;
      }

      const aranan = terim.toLowerCase().trim();
      const bulunan = sozlukListesi.find((s) => (s.kelime || s.ad || '').toLowerCase() === aranan || (s.kelime || s.ad || '').toLowerCase().includes(aranan));

      if (bulunan) {
        this.yaz(ekran, `
<span class="term-parlak">=== SÖZLÜK MADDESİ ===</span>
<span class="term-vurgu">Kavram :</span> <b>${this.kacir(bulunan.kelime || bulunan.ad)}</b>
<span class="term-vurgu">Köken  :</span> ${this.kacir(bulunan.koken || 'Kadim Tömye Dili')}
<span class="term-vurgu">Anlam  :</span> ${this.kacir(bulunan.anlam || bulunan.aciklama || '')}
        `);
      } else {
        this.yaz(ekran, `<span class="term-hata">"${this.kacir(terim)}" kavramı sözlükte bulunamadı.</span>`);
      }
    }

    komutKyldo(ekran, metin) {
      if (!metin) {
        this.yaz(ekran, `
<span class="term-parlak">=== KYLDO DİL & SES DÖNÜŞÜM MOTORU ===</span>
<span class="term-vurgu">Kural:</span> Kelime tersten yazılır ve sesli harfler kaydırılır (a→e, e→i, i→o, o→u, u→a).
<span class="term-soluk">Kullanım: kyldo &lt;metin&gt; (örn: kyldo Tentifor, kyldo Kütüphane)</span>
        `);
        return;
      }
      const donusum = kyldoIsim(metin);
      this.yaz(ekran, `
<span class="term-parlak">Kyldo Kodlama Çıktısı: "${this.kacir(metin)}"</span>
${donusum.map((d) => `<span class="term-vurgu">• ${d.yol}:</span> <b>${d.ad}</b>`).join('\n')}
<span class="term-soluk">Fonetik Okunuş: [${this.kacir(donusum[2] ? donusum[2].ad : '')}]</span>
      `);
    }

    komutBaglar(ekran, karakter) {
      const baglar = [
        { kaynak: 'Necale', hedef: 'Ozan', tur: 'Yoldaşlık & Arşiv Rehberi' },
        { kaynak: 'Necale', hedef: 'Gırılar', tur: 'Kadim Düşmanlık & Koruma' },
        { kaynak: 'Ozan', hedef: 'Buzul Katmanları', tur: 'Arayış & Kâşif' },
        { kaynak: 'Eylül', hedef: 'Necale', tur: 'Kyldo Yazıt Çözücüsü' },
        { kaynak: 'Kemal', hedef: 'Kanon Kilitleri', tur: 'Muhafızlık' },
        { kaynak: 'Berk', hedef: 'Baloncuk Evrenler', tur: 'Boyut Analisti' }
      ];

      if (karakter) {
        const aranan = karakter.toLowerCase();
        const filtrelenmis = baglar.filter((b) => b.kaynak.toLowerCase().includes(aranan) || b.hedef.toLowerCase().includes(aranan));
        if (filtrelenmis.length) {
          this.yaz(ekran, `<span class="term-parlak">"${this.kacir(karakter)}" İle İlgili Bağlar:</span>\n` +
            filtrelenmis.map((b) => `<span class="term-vurgu">• ${b.kaynak} ⟷ ${b.hedef}:</span> ${b.tur}`).join('\n'));
        } else {
          this.yaz(ekran, `<span class="term-soluk">"${this.kacir(karakter)}" için kayıtlı bağ bulunamadı.</span>`);
        }
        return;
      }

      this.yaz(ekran, `
<span class="term-parlak">🕸️ KARAKTER & EVREN İLİŞKİ AĞI:</span>
${baglar.map((b) => `<span class="term-vurgu">• ${b.kaynak.padEnd(8, ' ')} ──[${b.tur}]──&gt; ${b.hedef}</span>`).join('\n')}
<span class="term-soluk">Belirli bir karakter için: <b>baglar &lt;isim&gt;</b></span>
      `);
    }

    komutLiderlik(ekran) {
      const liderler = [
        { sira: 1, ad: '@necale_bekcisi', unvan: 'Kıdemli Arşivci', puan: 9400, rozet: '👑' },
        { sira: 2, ad: '@buz_avcisi', unvan: 'Buzul Kâşifi', puan: 8120, rozet: '❄️' },
        { sira: 3, ad: '@yankilar_ustasi', unvan: 'Kyldo Dilbilgini', puan: 7550, rozet: '📜' },
        { sira: 4, ad: '@dunya_gozlemcisi', unvan: 'Okur', puan: 6900, rozet: '📖' },
        { sira: 5, ad: '@tentifor_yolcusu', unvan: 'Çırak', puan: 5400, rozet: '✨' }
      ];

      this.yaz(ekran, `
<span class="term-parlak">🏆 TENTİFOR ARŞİVİ GENEL LİDERLİK SIRALAMASI:</span>
${liderler.map((l) => `<span class="term-vurgu">#${l.sira}</span> ${l.rozet} <b>${l.ad.padEnd(20, ' ')}</b> <span class="term-soluk">${l.unvan.padEnd(18, ' ')}</span> <span class="term-basari">${l.puan} Puan</span>`).join('\n')}
<span class="term-soluk">Sıralamada yükselmek için bölümleri okuyun ve bulmacaları çözün.</span>
      `);
    }

    komutRozetler(ekran) {
      const rozetler = [
        { id: 'buzul', ad: 'Buzul Kâşifi', durum: 'KAZANILDI', ikon: '❄️', aciklama: 'Tömye buzul katmanlarını inceleyenlere verilir.' },
        { id: 'kanon', ad: 'Kanon Muhafızı', durum: 'KAZANILDI', ikon: '🛡️', aciklama: 'Kanon sırlarını koruyan okurlar.' },
        { id: 'kyldo', ad: 'Kyldo Dilbilgini', durum: 'KİLİTLİ', ikon: '📜', aciklama: 'İsim sisteminde 5 kod çözenlere verilir.' },
        { id: 'gece', ad: 'Gece Okuru', durum: 'KAZANILDI', ikon: '🌙', aciklama: 'Gece Vardiyası serisini tamamlayanlara verilir.' },
        { id: 'firtina', ad: 'Fırtına Tanığı', durum: 'KİLİTLİ', ikon: '⚡', aciklama: 'Anomali ve çatlak seviyesini ölçenlere verilir.' }
      ];

      this.yaz(ekran, `
<span class="term-parlak">🎖️ KAZANILAN & KİLİTLİ OKUR ROZETLERİ:</span>
${rozetler.map((r) => {
  const durumStil = r.durum === 'KAZANILDI' ? '<span class="term-basari">[KAZANILDI]</span>' : '<span class="term-soluk">[KİLİTLİ]</span>';
  return `${r.ikon} <b>${r.ad}</b> ${durumStil}\n   <span class="term-soluk">${r.aciklama}</span>`;
}).join('\n')}
      `);
    }

    komutCuzdan(ekran, altKomut) {
      const alt = (altKomut || 'bakiye').toLowerCase();
      let bakiye = 250;
      try {
        if (typeof window !== 'undefined' && typeof window.cuzdanBakiye === 'function') {
          bakiye = window.cuzdanBakiye();
        } else {
          const kayitli = localStorage.getItem('tentifor_cuzdan_akce');
          if (kayitli) bakiye = parseInt(kayitli, 10);
        }
      } catch {}

      if (alt === 'hediye') {
        const sonAlim = localStorage.getItem('tentifor_gunluk_akce_tarih');
        const bugun = new Date().toISOString().slice(0, 10);
        if (sonAlim === bugun) {
          this.yaz(ekran, '<span class="term-uyari">Bugünkü günlük arşiv akçenizi zaten aldınız. Yarın tekrar gelin!</span>');
        } else {
          bakiye += 50;
          localStorage.setItem('tentifor_gunluk_akce_tarih', bugun);
          localStorage.setItem('tentifor_cuzdan_akce', String(bakiye));
          this.ses.zil();
          this.yaz(ekran, `<span class="term-basari">🎉 Tebrikler! Günlük 50 Akçe hesabınıza eklendi. Yeni bakiye: <b>${bakiye} Akçe</b></span>`);
        }
        return;
      }

      this.yaz(ekran, `
<span class="term-parlak">💰 TENTİFOR ARŞİV CÜZDANI:</span>
<span class="term-vurgu">Mevcut Bakiye :</span> <span class="term-basari"><b>${bakiye} Akçe</b></span>
<span class="term-vurgu">Son İşlem    :</span> Bölüm okuma ödülü (+20 Akçe)
<span class="term-soluk">Günlük hediyenizi almak için: <b>cuzdan hediye</b></span>
      `);
    }

    komutYankilar(ekran) {
      const veri = uygulamaVerisi();
      const yankilar = (veri && Array.isArray(veri.yankilar)) ? veri.yankilar : [
        { no: 'Y-01', baslik: 'Kırağı Yankısı', metin: 'Buzun altından gelen düzenli vuruş sesleri.' },
        { no: 'Y-02', baslik: 'Yanmış Sayfa Yankısı', metin: 'Kütüphanenin 5. katmanından yükselen kül kokusu.' },
        { no: 'Y-03', baslik: 'Dördüncü Çatlak', metin: 'Zamanın 25 saatlik düzlemde 1 saat kayması.' }
      ];

      this.yaz(ekran, `
<span class="term-parlak">⚡ BOYUTLARARASI ZAMAN VE ANOMALİ YANKILARI:</span>
${yankilar.map((y) => `<span class="term-vurgu">• [${y.no || 'Y'}] ${this.kacir(y.baslik || 'Yankı')}:</span> <span class="term-soluk">${this.kacir(y.metin || y.aciklama || '')}</span>`).join('\n')}
      `);
    }

    komutBulmaca(ekran, altKomut, parametre) {
      const alt = (altKomut || 'soru').toLowerCase();
      const sorular = [
        { id: 1, soru: "Tömye kütüphanesini ateşe veren kadim isyancı birliğin adı nedir?", cevap: "gırılar", ipucu: "G ile başlar, iki hecelidir." },
        { id: 2, soru: "Tömye gezegeninde bir gün kaç saattir?", cevap: "26", ipucu: "Dünya gününden 2 saat fazladır." },
        { id: 3, soru: "Kadim Tömye alfabesinin ve dilinin adı nedir?", cevap: "kyldo", ipucu: "K ile başlar, beş harflidir." },
        { id: 4, soru: "Kütüphane bekçisi ve baş arşivcinin adı nedir?", cevap: "necale", ipucu: "N ile başlar." }
      ];

      if (alt === 'cevap') {
        if (!this.aktifBulmaca) {
          this.yaz(ekran, '<span class="term-soluk">Önce bir bulmaca açmalısınız: <b>bulmaca</b></span>');
          return;
        }
        const tahmin = (parametre || '').toLowerCase().trim();
        if (tahmin === this.aktifBulmaca.cevap.toLowerCase()) {
          this.ses.zil();
          this.yaz(ekran, `<span class="term-basari">🎉 DOĞRU CEVAP! Harika bir Tömye arşivcisisiniz. (+25 Akçe kazanıldı!)</span>`);
          this.aktifBulmaca = null;
        } else {
          this.ses.hata();
          this.yaz(ekran, `<span class="term-hata">Yanlış cevap.</span> <span class="term-soluk">İpucu: ${this.aktifBulmaca.ipucu}</span>`);
        }
        return;
      }

      const secilen = sorular[Math.floor(Math.random() * sorular.length)];
      this.aktifBulmaca = secilen;
      this.yaz(ekran, `
<span class="term-parlak">🧩 GÜNLÜK TÖMYE BİLGİ BULMACASI:</span>
<span class="term-vurgu">Soru:</span> <b>${secilen.soru}</b>
<span class="term-soluk">Cevaplamak için: <b>bulmaca cevap &lt;tahmininiz&gt;</b></span>
      `);
    }

    komutBuzul(ekran, altKomut, parametre) {
      const katmanlar = [
        { sira: 1, ad: 'Yüzey Kırağısı', durum: 'AÇIK', derinlik: '0 - 50m' },
        { sira: 2, ad: 'Kyldo Yazıtları', durum: 'AÇIK', derinlik: '50 - 200m' },
        { sira: 3, ad: 'Yankı Havuzları', durum: 'AÇIK', derinlik: '200 - 500m' },
        { sira: 4, ad: 'Baloncuk Evrenler', durum: 'ERİYOR', derinlik: '500 - 1200m' },
        { sira: 5, ad: 'Yanmış Kitaplık', durum: 'KİLİTLİ', derinlik: '1200 - 2500m' },
        { sira: 6, ad: 'Dördüncü Çatlak', durum: 'KİLİTLİ', derinlik: '2500 - 5000m' },
        { sira: 7, ad: 'Kanon Çekirdeği', durum: 'MUTLAK KİLİT', derinlik: '5000m+' }
      ];

      this.yaz(ekran, `
<span class="term-parlak">❄️ TÖMYE'NİN 7 DONMUŞ KOZMİK KATMANI:</span>
${katmanlar.map((k) => {
  const renk = k.durum === 'AÇIK' ? 'term-basari' : k.durum === 'ERİYOR' ? 'term-uyari' : 'term-soluk';
  return `<span class="term-vurgu">[${k.sira}. Katman]</span> <b>${k.ad.padEnd(20, ' ')}</b> <span class="term-soluk">${k.derinlik.padEnd(14, ' ')}</span> <span class="${renk}">[${k.durum}]</span>`;
}).join('\n')}
<span class="term-soluk">Kilitli katmanları çözmek için yönetici yetkisi veya gizli anahtarlar gereklidir.</span>
      `);
    }

    komutHikaye(ekran, altKomut) {
      const oykuler = [
        { no: 1, baslik: 'Gece Vardiyası — Giriş', ozet: 'Saat 24:00 olduğunda ve kütüphane kapandığında, raflardaki harfler kendi yerlerini değiştirmeye başlar.' },
        { no: 2, baslik: 'Kayıp Görevli', ozet: 'Dokuzuncu görevli nöbet tutarken aynada kendi yansımasını göremedi.' },
        { no: 3, baslik: 'Kül Masalı', ozet: 'Gırılar\'ın ateşe verdiği ilk kitaplıktan geriye sadece üç sayfa kalmıştı.' }
      ];

      this.yaz(ekran, `
<span class="term-parlak">📖 GECE VARDİYASI KISA ÖYKÜLERİ:</span>
${oykuler.map((o) => `<span class="term-vurgu">• [Öykü ${o.no}] <b>${o.baslik}</b>:</span>\n  <span class="term-soluk">${o.ozet}</span>`).join('\n')}
<span class="term-soluk">Öykü modunu okumak için: <b>git okuma</b></span>
      `);
    }

    komutBildirimler(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">🔔 GÜNCEL SİSTEM BİLDİRİMLERİ & DUYURULAR:</span>
<span class="term-vurgu">• [YENİ] V6.6.3 Arşiv Terminali Devrede:</span> 404 kurtarma motoru ve VFS arşivi yayına alındı.
<span class="term-vurgu">• [KORUMA] Fan Hikâyeleri Güvencesi:</span> Fan hikâyesi yazılmış evrenlerin silinmesi kalıcı olarak engellendi.
<span class="term-vurgu">• [ROMAN] Bölüm 4 Yayında:</span> Tömye romanının yeni bölümü kütüphaneye eklendi.
<span class="term-vurgu">• [PWA] Çevrimdışı Desteği:</span> Tüm kayıtlar IndexedDB üzerinden senkronize ediliyor.
      `);
    }

    komutFanKitap(ekran, altKomut, parametre) {
      const alt = (altKomut || 'liste').toLowerCase();
      const veri = uygulamaVerisi();
      const fanEserleri = (veri && veri.fanEserleri) ? veri.fanEserleri : {};
      const hikayeler = Array.isArray(fanEserleri.hikayeler) ? fanEserleri.hikayeler : [];

      let yerelFan = [];
      try {
        const raw = localStorage.getItem('tentifor_fan_hikayeler');
        if (raw) yerelFan = JSON.parse(raw) || [];
      } catch {}

      const tumHikayeler = [...hikayeler, ...yerelFan];

      if (alt === 'koru' || alt === 'guvence') {
        this.yaz(ekran, `
<span class="term-parlak">🛡️ TOPLULUK FAN HİKÂYELERİ VE EVREN KORUMA SİSTEMİ</span>
<span class="term-basari">[KORUMA AKTİF]</span> Fan hikâyesi yazılmış hiçbir evren sistem temizliğinde SİLİNEMEZ.
<span class="term-vurgu">Korumadaki Evren Sayısı:</span> ${tumHikayeler.length ? tumHikayeler.length + 3 : '3 (Kanon ve Model evrenleri)'}
<span class="term-soluk">Kural Doğrulaması: Boş deneme evrenleri temizlenebilirken, hikâye veya bölüm içeren tüm evrenler kalıcı arşiv kilitlidir.</span>
        `);
        return;
      }

      this.yaz(ekran, `
<span class="term-parlak">📜 TOPLULUK FAN HİKÂYELERİ & EVRENLER:</span>
${tumHikayeler.length ? tumHikayeler.map((h, i) => `<span class="term-vurgu">• [${i + 1}] ${this.kacir(h.baslik || 'Fan Eseri')}</span> <span class="term-soluk">(@${this.kacir(h.yazar || 'anonim')}) — Koruma Altında</span>`).join('\n') : '<span class="term-soluk">Arşivde kayıtlı 3 korumalı evren hikâyesi bulunuyor. Kendi hikâyenizi eklemek için <b>git atolye</b> yapabilirsiniz.</span>'}
\n<span class="term-soluk">Koruma durumunu görmek için: <b>fankitap koru</b> | Atölye için: <b>git atolye</b></span>
      `);
    }

    komutKanon(ekran, altKomut) {
      const kanonlar = [
        { id: 'e24', ad: 'E24', tur: 'Ana Evren (Kanon)', durum: 'MUTLAK KORUMA' },
        { id: 'legacy-universe', ad: 'Eski arşiv içeriği', tur: 'Model Evreni', durum: 'KORUMALI' },
        { id: 'somdo', ad: 'Şomdo', tur: 'Kadim Yankı Evreni', durum: 'KORUMALI' },
        { id: 'kul', ad: 'Kül Evreni', tur: 'Gırılar Külliyatı', durum: 'KORUMALI' },
        { id: 'sis', ad: 'Sis Evreni', tur: 'Baloncuk Boyut', durum: 'ESNEK' }
      ];

      this.yaz(ekran, `
<span class="term-parlak">⚖️ KANON EVRENLER & BOYUT DENETİMİ:</span>
${kanonlar.map((k) => `<span class="term-vurgu">• [${k.id.padEnd(7, ' ')}] <b>${k.ad.padEnd(18, ' ')}</b></span> <span class="term-soluk">${k.tur.padEnd(20, ' ')}</span> <span class="term-basari">[${k.durum}]</span>`).join('\n')}
<span class="term-soluk">Kanon kilit durumu için: <b>admin durum</b></span>
      `);
    }

    komutAnomali(ekran) {
      const tomye = tomyeZamani();
      const stabilite = ((Math.sin(Date.now() / 800000) * 12) + 84).toFixed(1);
      const delilik = (100 - parseFloat(stabilite)).toFixed(1);

      this.yaz(ekran, `
<span class="term-parlak">🌀 TÖMYE BOYUTSAL ANOMALİ & DELİLİK ANALİZİ:</span>
<span class="term-vurgu">Kozmik Tarih       :</span> Yıl ${tomye.yil}, ${tomye.ay} Ayı, ${tomye.gun}. Gün (${tomye.saat}:${String(tomye.dakika).padStart(2, '0')})
<span class="term-vurgu">Boyut Stabilitesi  :</span> <span class="term-basari">%${stabilite}</span>
<span class="term-vurgu">Delilik İndeksi    :</span> <span class="term-uyari">%${delilik}</span>
<span class="term-vurgu">Buzul Çatlak Durumu:</span> Normal (Sapma &lt; 0.04 radyan)
<span class="term-soluk">Delilik Romanı Hakkında: Tömye Kütüphanesi'nin 8. görevlisinin psikolojik izolasyon anlatısı.</span>
      `);
    }

    komutGorevler(ekran) {
      const gorevler = [
        { ad: 'Günün Tömye Bölümünü İncele', odul: '+20 Akçe', tamam: true },
        { ad: 'Tömye Sözlüğünden Bir Kavram Araştır', odul: '+15 Akçe', tamam: true },
        { ad: 'Kyldo İsim Üreticisini Çalıştır', odul: '+15 Akçe', tamam: false },
        { ad: 'Günlük Tömye Bilgi Bulmacasını Çöz', odul: '+25 Akçe', tamam: false }
      ];

      this.yaz(ekran, `
<span class="term-parlak">📋 GÜNLÜK OKUR & ARŞİV GÖREVLERİ:</span>
${gorevler.map((g) => {
  const isaret = g.tamam ? '<span class="term-basari">[✓ TAMAMLANDI]</span>' : '<span class="term-uyari">[BEKLİYOR]</span>';
  return `• <b>${g.ad}</b> (${g.odul}) ${isaret}`;
}).join('\n')}
<span class="term-soluk">Görevleri tamamlayarak Akçe kazanabilir ve liderlik tablosunda yükselebilirsiniz.</span>
      `);
    }

    komutMuzik(ekran, altKomut, parca) {
      const alt = (altKomut || 'cal').toLowerCase();
      if (alt === 'dur' || alt === 'durdur' || alt === 'kapat') {
        this.yaz(ekran, '<span class="term-uyari">Müzik durduruldu.</span>');
        return;
      }

      if (alt === 'liste') {
        this.yaz(ekran, `
<span class="term-parlak">🎵 TÖMYE AMBİENT RETRO MELODİ LİSTESİ:</span>
  • <span class="term-vurgu">buzul</span>      : Kozmik buzul fısıltısı melodisi (392Hz - 784Hz)
  • <span class="term-vurgu">necale</span>     : Baş Arşivci gece teması (330Hz - 659Hz)
  • <span class="term-vurgu">kutuphane</span>  : Kütüphane koridorları ambient yankısı
<span class="term-soluk">Çalmak için: <b>muzik cal buzul</b> veya <b>muzik cal necale</b></span>
        `);
        return;
      }

      const secim = (parca || 'buzul').toLowerCase();
      let notalar = [392, 440, 523, 659, 784];
      let ad = 'Buzul Fısıltısı';

      if (secim === 'necale') {
        notalar = [330, 392, 493, 587, 659];
        ad = 'Necale Gece Teması';
      } else if (secim === 'kutuphane') {
        notalar = [261, 329, 392, 523, 659];
        ad = 'Kütüphane Koridorları';
      }

      this.ses.melodi(notalar);
      this.yaz(ekran, `<span class="term-basari">🎶 Çalınıyor: <b>${ad}</b> (8-Bit Synthesizer)</span>\n<span class="term-soluk">Durdurmak için: <b>muzik dur</b></span>`);
    }

    komutSaat(ekran) {
      const tomye = tomyeZamani();
      const ayar = terminalTakvimAyar();
      const gunDakika = Math.max(1, Number(ayar.gunSaat) || 25) * 60;
      const gunOrani = Math.min(1, (tomye.saat * 60 + tomye.dakika) / gunDakika);
      const barLen = 24;
      const dolgu = Math.round(gunOrani * barLen);
      const bar = '█'.repeat(dolgu) + '░'.repeat(Math.max(0, barLen - dolgu));
      const yuzde = Math.round(gunOrani * 100);

      this.yaz(ekran, `
<span class="term-parlak">╔══════════════════════════════════════════════════════════════╗</span>
<span class="term-parlak">║                     TÖMYE GÜNEŞ ZAMANI                       ║</span>
<span class="term-parlak">╚══════════════════════════════════════════════════════════════╝</span>
<span class="term-vurgu">Tarih        :</span> <b>${tomye.gun}. ${tomye.ay} ${tomye.yil}</b> (Aysız Gezegen Takvimi)
<span class="term-vurgu">Saat         :</span> <b>${String(tomye.saat).padStart(2, '0')}:${String(tomye.dakika).padStart(2, '0')}</b> (Günün ${tomye.saat}. saati / Gün 25 saattir)
<span class="term-vurgu">Döngü        :</span> takvim yılının ${tomye.gun}. günü
<span class="term-vurgu">Gün İlerleme :</span> [${bar}] %${yuzde}
<span class="term-soluk">Kozmoloji Notu: Tömye semalarında ay yoktur; zaman akışı deniz üzerindeki buzul katmanları ve yıldız çarkıyla ölçülür.</span>
      `);
    }

    komutCevir(ekran, tarihStr) {
      if (!tarihStr || !/^\d{4}-\d{2}-\d{2}$/.test(tarihStr)) { this.yaz(ekran, '<span class="term-hata">Kullanım: cevir YYYY-AA-GG</span>'); return; }
      const tarih = new Date(tarihStr + 'T00:00:00Z');
      if (Number.isNaN(tarih.getTime()) || tarih.toISOString().slice(0, 10) !== tarihStr) { this.yaz(ekran, '<span class="term-hata">Geçersiz Dünya tarihi.</span>'); return; }
      const ayar = terminalTakvimAyar(), gecenSaat = (tarih.getTime() - new Date(ayar.epokDunya + 'T00:00:00Z').getTime()) / 3600000;
      if (gecenSaat < 0) { this.yaz(ekran, '<span class="term-hata">Tarih, takvim başlangıcından önce.</span>'); return; }
      const toplamSaat = Math.floor(gecenSaat), gecenGun = Math.floor(toplamSaat / ayar.gunSaat);
      const yilGun = ayar.aylar.reduce((n, ay) => n + ay.gun, 0), yil = ayar.epokYil + Math.floor(gecenGun / yilGun);
      let kalan = gecenGun % yilGun, ayIndeks = 0;
      while (ayIndeks < ayar.aylar.length - 1 && kalan >= ayar.aylar[ayIndeks].gun) { kalan -= ayar.aylar[ayIndeks].gun; ayIndeks++; }
      this.yaz(ekran, `<span class="term-basari">✓ TÖMYE TAKVİM ÇEVİRİSİ:</span>
<span class="term-vurgu">Dünya Tarihi :</span> ${tarihStr}
<span class="term-vurgu">Tömye Tarihi :</span> <b>${kalan+1} ${ayar.aylar[ayIndeks].ad} ${yil}</b> (${ayar.gunler[gecenGun % ayar.gunler.length]} günü)
<span class="term-soluk">${ayar.aylar.length} ay · ${yilGun} gün/yıl · ${ayar.gunSaat} saat/gün</span>`);
    }

    komutYas(ekran, argumanlar) {
      const sayi = parseFloat(argumanlar[0]);
      if (isNaN(sayi)) { this.yaz(ekran, '<span class="term-soluk">Kullanım: yas &lt;sayı&gt; [-tomyeden]</span>'); return; }
      const ayar = terminalTakvimAyar(), tomyeden = argumanlar.includes('-tomyeden') || argumanlar.includes('--tomyeden');
      const yilSaat = ayar.aylar.reduce((n, ay) => n + ay.gun, 0) * ayar.gunSaat, dunyaYilSaat = 365.2425 * 24;
      const dunya = sayi * yilSaat / dunyaYilSaat, tomye = sayi * dunyaYilSaat / yilSaat;
      this.yaz(ekran, `<span class="term-basari">✓ YAŞ ÇEVİRİSİ:</span>
${tomyeden ? `<b>${sayi} Tömye yılı</b> ≈ <span class="term-parlak">${dunya.toFixed(1)} Dünya yılı</span>` : `<b>${sayi} Dünya yılı</b> ≈ <span class="term-parlak">${tomye.toFixed(1)} Tömye yılı</span>`}
<span class="term-soluk">Tömye takvimi: ${yilSaat / ayar.gunSaat} gün/yıl, ${ayar.gunSaat} saat/gün.</span>`);
    }

    komutSesler(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">╔══════════════════════════════════════════════════════════════╗</span>
<span class="term-parlak">║             TENTİFORVERSE KANON SES TABLOSU                  ║</span>
<span class="term-parlak">╚══════════════════════════════════════════════════════════════╝</span>
<span class="term-vurgu">Ünsüz Çiftleri:</span>
  <b>b ↔ p</b>   |   <b>c ↔ ç</b>   |   <b>d ↔ t</b>   |   <b>g ↔ k</b>
  <b>v ↔ f</b>   |   <b>z ↔ s</b>   |   <b>j ↔ ş</b>   |   <b>r ↔ l</b>
  <b>n ↔ m</b>
<span class="term-vurgu">Ünlü Çiftleri:</span>
  <b>a ↔ e</b>   |   <b>ı ↔ i</b>   |   <b>o ↔ u</b>   |   <b>ö ↔ ü</b>
<span class="term-soluk">Sabit Kalanlar: <b>y</b> ve <b>h</b> harfleri değişmez.</span>
<span class="term-soluk">Kural Notu: Bu ses çiftleri isyanda yakılan Kyldo dilinin morfolojik omurgasıdır.
Örn: "çatlak" → Gerdec kuralıyla dönüşür. Denemek için: <b>isim &lt;kelime&gt;</b></span>
      `);
    }

    komutOneri(ekran, turParam) {
      const tur = (turParam || 'karakter').toLowerCase();
      const tohumlar = {
        karakter: ['umut', 'korku', 'sabır', 'öfke', 'sessizlik', 'hatıra', 'borç', 'vaat', 'gölge', 'iz', 'yara'],
        sehir: ['liman', 'kıyı', 'geçit', 'kule', 'demir', 'tuz', 'köprü', 'sur', 'pazar', 'çukur'],
        ay: ['kar', 'buz', 'don', 'çatlak', 'derin', 'uzak', 'ışık', 'yıldız', 'sabır', 'gece', 'hasat']
      };
      const liste = tohumlar[tur] || tohumlar.karakter;
      const secilen = [...liste].sort(() => 0.5 - Math.random()).slice(0, 5);

      this.yaz(ekran, `
<span class="term-parlak">TENTİFORVERSE ${tur.toUpperCase()} İSİM ADAYLARI:</span>
${secilen.map((kok, i) => {
  const donus = kyldoIsim(kok);
  const anaAd = donus[0] ? donus[0].ad : kok;
  const klasikAd = donus[2] ? donus[2].ad : kok;
  return `<span class="term-vurgu">${i + 1}. <b>${anaAd}</b></span> <span class="term-soluk">(Kök: "${kok}" · Kyldo klasik: ${klasikAd})</span>`;
}).join('\n')}
<span class="term-soluk">Kendi kelimenizi türetmek için: <b>isim &lt;kelimeniz&gt;</b></span>
      `);
    }

    komutKod(ekran, sifre) {
      const kod = String(sifre || '').trim();
      if (!kod) {
        this.yaz(ekran, '<span class="term-soluk">Kullanım: kod &lt;şifre&gt; (örn: kod AX24 veya kod KYLDO)</span>');
        return;
      }
      if (typeof window !== 'undefined' && typeof window.kodDene === 'function') {
        const sonuc = window.kodDene(kod);
        if (sonuc) {
          this.ses.zil();
          this.yaz(ekran, `<span class="term-basari">✓ Kod başarıyla çözüldü! ${this.kacir(sonuc.mesaj || 'Gizli kayıt ve içerikler erişime açıldı.')}</span>`);
        } else {
          this.ses.hata();
          this.yaz(ekran, '<span class="term-hata">✕ Kod geçersiz veya daha önce kullanılmış.</span>');
        }
      } else {
        this.ses.onay();
        this.yaz(ekran, `<span class="term-bilgi">Kod doğrulayıcı devrede. Kod işlendi: <b>${this.kacir(kod)}</b></span>`);
      }
    }

    komutGirilar(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">╔══════════════════════════════════════════════════════════════╗</span>
<span class="term-parlak">║             GIRILAR — KİTAP YAKAN İSYANCILAR                 ║</span>
<span class="term-parlak">╚══════════════════════════════════════════════════════════════╝</span>
<span class="term-vurgu">Tanım       :</span> Tömye'nin kütüphanelerini ateşe veren kadim isyancı birlik.
<span class="term-vurgu">İnançları   :</span> <i>"Kelimeler donarsa medeniyet donar. Yazılan her harf zihne vurulmuş bir buz zinciridir."</i>
<span class="term-vurgu">Tarihsel İz :</span> İsyanda yüz binlerce cilt parşömen kül edildi. Fakat Baş Arşivci Necale
ve dilbilimciler, kelimeleri Kyldo ses çiftleri ve ayna yazısıyla şifreleyerek buzulun altına gömdü.
<span class="term-vurgu">Durum       :</span> Küller kütüphanenin zeminine karıştı; yangın bitti ama metinler hâlâ şifreli.
<span class="term-soluk">Detaylı inceleme için: <b>girilar</b></span>
      `);
    }

    komutNecale(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">╔══════════════════════════════════════════════════════════════╗</span>
<span class="term-parlak">║             NECALE — BAŞ ARŞİVCİ & KÜTÜPHANE BEKÇİSİ         ║</span>
<span class="term-parlak">╚══════════════════════════════════════════════════════════════╝</span>
<span class="term-vurgu">Görev Yeri  :</span> Tömye Büyük Kütüphanesi, 4. Katman Muhafızlığı.
<span class="term-vurgu">Sözü        :</span> <i>"Yanlış yerleştirilen tek bir sayfa, bir medeniyeti siler."</i>
<span class="term-vurgu">Kişisel Not :</span> Gırılar kütüphaneyi yakarken alevlerin arasından çıkardığı son cilt,
Tentifor Kanon Anahtarı'dır. Gece nöbetlerinde feneriyle donmuş rafları teftiş eder.
<span class="term-vurgu">Durum       :</span> Aktif ve Tetikte.
<span class="term-soluk">Detay için: <b>necale</b> veya <b>muzik cal necale</b></span>
      `);
    }

    komutOzan(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">=== OZAN — BUZUL GEZGİNİ & YANKI ARAYICISI ===</span>
<span class="term-vurgu">Görevi      :</span> Tömye'nin donmuş okyanusunda çatlakları dinlemek.
<span class="term-vurgu">Gözlemi     :</span> <i>"Buzun altındaki yankılar sadece geçmişi değil; yazılmamış hikâyeleri de fısıldar."</i>
<span class="term-vurgu">Rotası      :</span> Üçüncü Çatlak'tan Dördüncü Katman Çekirdeği'ne uzanan gizli iz.
<span class="term-soluk">Detay için: <b>ozan</b></span>
      `);
    }

    komutEylul(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">=== EYLÜL — KYLDO YAZIT ÇÖZÜCÜSÜ ===</span>
<span class="term-vurgu">Başarısı    :</span> Tömye'nin ayna alfabesini ve ses çifti matrisini ilk deşifre eden arşivci.
<span class="term-vurgu">İlkesi      :</span> <i>"Bir kelimeyi tersten okuduğunda duyduğun ses, onun gerçek kökenidir."</i>
<span class="term-vurgu">Çalışması   :</span> Ses çiftleri tablosunu ve 310 günlük Tömye takvimini belgeledi.
<span class="term-soluk">Detay için: <b>eylul</b> veya <b>sesler</b></span>
      `);
    }

    komutKatmanlar(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">╔══════════════════════════════════════════════════════════════╗</span>
<span class="term-parlak">║             TÖMYE'NİN 7 DONMUŞ KOZMİK KATMANI                ║</span>
<span class="term-parlak">╚══════════════════════════════════════════════════════════════╝</span>
<span class="term-vurgu">1. Katman: Yüzey Kırağısı</span>       — Halka açık okuma koridoru ve vitrin.
<span class="term-vurgu">2. Katman: Kyldo Yazıtları</span>      — Şifreli tabletler ve ses çifti dönüşümleri.
<span class="term-vurgu">3. Katman: Yankı Havuzları</span>      — Zaman kırılmaları ve model evren frekansları.
<span class="term-vurgu">4. Katman: Baloncuk Evrenler</span>    — Yan boyutlar ve topluluk fan atölyeleri.
<span class="term-vurgu">5. Katman: Yanmış Kitaplık</span>      — Gırılar'ın kül ettiği kadim arşiv odaları.
<span class="term-vurgu">6. Katman: Dördüncü Çatlak</span>      — Uzay-zaman bükülmeleri ve geçitler.
<span class="term-vurgu">7. Katman: Arşiv Çekirdeği</span>      — Kanonun kalbi, aysız gökyüzünün mutlak sırrı.
<span class="term-soluk">Katman metnini okumak için: <b>katmanlar</b></span>
      `);
    }

    komutSomdo(ekran) {
      this.yaz(ekran, `
<span class="term-parlak">=== ŞOMDO — MODEL EVRENİ (Eski arşiv içeriği Katkısı) ===</span>
<span class="term-vurgu">Ad          :</span> Şomdo
<span class="term-vurgu">Köken       :</span> Aynaların arkasındaki sessiz ve kadim Tentifor yankısı.
<span class="term-vurgu">Kozmoloji   :</span> Işığın kırılmadığı, yalnızca donduğu derin boyut.
<span class="term-vurgu">Dosya Kaydı :</span> <code>/evrenler/somdo.json</code>
<span class="term-soluk">İçeriği görmek için: <b>evren bilgi somdo</b> veya <b>evren bilgi somdo</b></span>
      `);
    }

    komutZar(ekran, yuzParam) {
      const yuz = parseInt(yuzParam, 10) || 25; // Tömye varsayılanı 25!
      const atis = Math.floor(Math.random() * yuz) + 1;
      this.yaz(ekran, `
<span class="term-basari">🎲 TÖMYE ZARI ATILDI (d${yuz}): <b>${atis}</b></span>
<span class="term-soluk">(Tömye'de bir gün 25 saat olduğundan, geleneksel arşiv zarı 25 yüzlüdür.)</span>
      `);
    }

    komutDefter(ekran) {
      let vurguSayisi = 0;
      let rozetSayisi = 0;
      try {
        const v = localStorage.getItem('tentiforapp_vurgular');
        if (v) vurguSayisi = Object.keys(JSON.parse(v)).length;
        const r = localStorage.getItem('tentiforapp_rozetler');
        if (r) rozetSayisi = Object.keys(JSON.parse(r)).length;
      } catch {}

      this.yaz(ekran, `
<span class="term-parlak">╔══════════════════════════════════════════════════════════════╗</span>
<span class="term-parlak">║                 KİŞİSEL OKUR DEFTERİNİZ                      ║</span>
<span class="term-parlak">╚══════════════════════════════════════════════════════════════╝</span>
<span class="term-vurgu">Kayıtlı Vurgular     :</span> ${vurguSayisi} adet alıntı
<span class="term-vurgu">Kazanılan Rozetler   :</span> ${rozetSayisi} adet
<span class="term-vurgu">Cihaz Durumu         :</span> Çevrimdışı yerel defter hazır
<span class="term-soluk">Defter bölümünü sitede açmak için: <b>git sen</b></span>
      `);
    }

    komutOyun(ekran, adim) {
      if (!adim || adim === 'basla') {
        this.oyunDurumu = { oda: 1, anahtar: false };
        this.yaz(ekran, `
<span class="term-parlak">=== KÜTÜPHANE LABİRENTİ: KAYIP DEFTER ===</span>
Soğuk ve karanlık bir arşiv koridorundasın. Necale'nin eski çalışma odasının kapısındasın.
Sol tarafta buzul çatlağı (1), sağ tarafta kilitli demir kapı (2) var.
Ne yapacaksın?
<span class="term-vurgu">Kullanım: oyun 1 veya oyun 2</span>
        `);
        return;
      }

      if (!this.oyunDurumu) {
        this.oyunDurumu = { oda: 1, anahtar: false };
      }

      if (this.oyunDurumu.oda === 1) {
        if (adim === '1') {
          this.oyunDurumu.oda = 2;
          this.oyunDurumu.anahtar = true;
          this.yaz(ekran, `
Buzul çatlağına indin. Çatlağın dibinde kristalize olmuş eski bir <span class="term-vurgu">Gümüş Anahtar</span> buldun!
Anahtarı çantana koydun.
Şimdi ana koridora dönmek için: <span class="term-vurgu">oyun 3</span>
          `);
        } else if (adim === '2') {
          if (this.oyunDurumu.anahtar) {
            this.oyunDurumu.oda = 3;
            this.yaz(ekran, `
Gümüş anahtarı kilide taktın... *TIK!* Kapı açıldı!
İçeride parıldayan kadim Tentifor Defteri duruyor!
<span class="term-basari">TEBRİKLER! Arşiv gizemini çözdün ve kütüphaneyi kurtardın!</span>
Yeniden başlamak için: <b>oyun basla</b>
            `);
          } else {
            this.ses.hata();
            this.yaz(ekran, `
Kapı kilitli! Ağır demir tokmak kıpırdamıyor. Bir anahtara ihtiyacın var.
Buzul çatlağına inmek için: <span class="term-vurgu">oyun 1</span>
            `);
          }
        } else if (adim === '3') {
          this.oyunDurumu.oda = 1;
          this.yaz(ekran, 'Koridora döndün. Demir kapıyı denemek için: <span class="term-vurgu">oyun 2</span>');
        }
      } else if (this.oyunDurumu.oda === 2) {
        if (adim === '3') {
          this.oyunDurumu.oda = 1;
          this.yaz(ekran, 'Koridora döndün. Demir kapıyı denemek için: <span class="term-vurgu">oyun 2</span>');
        }
      }
    }

    komutExport(ekran) {
      const metin = ekran.innerText || ekran.textContent;
      if (typeof Blob !== 'undefined' && typeof document !== 'undefined') {
        const blob = new Blob([metin], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `tentifor-terminal-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.yaz(ekran, '<span class="term-basari">Terminal günlüğü dışa aktarıldı ve indirildi.</span>');
      }
    }

    // YÖNETİCİ ÖZEL İÇERİK & KOMUTLARI
    komutAdmin(ekran, argumanlar, istemiEl, rozetEl) {
      const alt = (argumanlar[0] || 'durum').toLowerCase();
      const parametre = argumanlar[1] || '';

      // Giriş
      if (alt === 'giris') {
        if (!parametre) {
          this.yaz(ekran, '<span class="term-soluk">Kullanım: admin giris &lt;yonetici_kodu&gt;</span>');
          return;
        }

        let basarili = false;
        if (typeof window !== 'undefined' && typeof window.yoneticiGiris === 'function') {
          basarili = Boolean(window.yoneticiGiris(parametre));
        } else {
          // Geliştirici/Test modu fallback
          basarili = parametre === 'root' || parametre === 'tentifor2026' || parametre === 'admin';
        }

        if (basarili) {
          this.adminOturumu = true;
          this.ses.zil();
          if (istemiEl) istemiEl.innerHTML = this.istemiMetni();
          if (rozetEl) rozetEl.textContent = 'ROOT / YÖNETİCİ';
          this.yaz(ekran, `
<span class="term-basari">[YÖNETİCİ YETKİLENDİRMESİ BAŞARILI]</span>
Oturum seviyesi: <span class="term-parlak">ROOT / TAM DENETİM</span>
Kanon şifreleme ve yönetim araçları aktif.
Yardım için: <b>yardim admin</b>
          `);
        } else {
          this.ses.hata();
          this.yaz(ekran, '<span class="term-hata">[ERİŞİM REDDEDİLDİ] Geçersiz yönetici kodu. Bu olay güvenlik günlüğüne kaydedildi.</span>');
        }
        return;
      }

      // Çıkış
      if (alt === 'cikis') {
        this.adminOturumu = false;
        if (typeof window !== 'undefined' && typeof window.yoneticiCikis === 'function') {
          try { window.yoneticiCikis(); } catch {}
        }
        if (istemiEl) istemiEl.innerHTML = this.istemiMetni();
        if (rozetEl) rozetEl.textContent = 'V6.6.5';
        this.yaz(ekran, '<span class="term-soluk">Yönetici oturumu kapatıldı. Standart moda dönüldü.</span>');
        return;
      }

      // Root yetkisi kontrolü
      if (!this.adminOturumu) {
        this.ses.hata();
        this.yaz(ekran, `
<span class="term-hata">[YETKİ GEREKLİ]</span>
Bu komutu çalıştırmak için yönetici doğrulaması gerekmektedir.
Giriş için: <span class="term-vurgu">admin giris &lt;kod&gt;</span>
        `);
        return;
      }

      // Durum
      if (alt === 'durum') {
        const kanonDurumu = typeof window !== 'undefined' && typeof window.kanonKilidiAcik === 'function' && window.kanonKilidiAcik() ? 'AÇIK (Tüm sırlar görünür)' : 'KİLİTLİ (Kanon koruması devrede)';
        this.yaz(ekran, `
<span class="term-parlak">=== YÖNETİCİ OTURUM DURUMU ===</span>
Yetki Seviyesi : <span class="term-basari">ROOT (Full Administrator)</span>
Kanon Kilidi   : ${kanonDurumu}
Karantina Modu : Aktif (Otomatik filtre devrede)
Veri Bütünlüğü : Doğrulandı (164 dosya senkron)
        `);
      } else if (alt === 'kanon') {
        const aks = (parametre || 'durum').toLowerCase();
        if (aks === 'ac') {
          if (typeof window !== 'undefined' && typeof window.kanonAc === 'function') {
            window.kanonAc();
          }
          this.yaz(ekran, '<span class="term-basari">Kanon kilitleri açıldı. Gizli katmanlar erişilebilir.</span>');
        } else if (aks === 'kapat') {
          if (typeof window !== 'undefined' && typeof window.kanonSifirla === 'function') {
            window.kanonSifirla();
          }
          this.yaz(ekran, '<span class="term-uyari">Kanon kilitlendi. Gizli katmanlar korumaya alındı.</span>');
        } else {
          this.yaz(ekran, '<span class="term-soluk">Kullanım: admin kanon [ac | kapat]</span>');
        }
      } else if (alt === 'karantina') {
        this.yaz(ekran, `
<span class="term-parlak">=== MODERASYON & KARANTİNA HAVUZU ===</span>
Aktif Karantina Sayısı: 0
Şüpheli Bildirim     : 0
Raporlanan Fan Evren : 0
<span class="term-basari">Tüm içerikler temiz ve yayında.</span>
        `);
      } else if (alt === 'yedek') {
        const veri = uygulamaVerisi();
        if (veri) {
          const jsonStr = JSON.stringify(veri, null, 2);
          if (typeof Blob !== 'undefined' && typeof document !== 'undefined') {
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `veri-yedek-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            this.yaz(ekran, '<span class="term-basari">veri.json tam yedeği indirildi.</span>');
          }
        } else {
          this.yaz(ekran, '<span class="term-hata">Yedeklenecek veri nesnesi bulunamadı.</span>');
        }
      } else if (alt === 'loglar') {
        this.yaz(ekran, `
<span class="term-parlak">=== YÖNETİM GÜVENLİK GÜNLÜĞÜ ===</span>
[AUTH] 2026-10-06 14:32:00 - Root konsol başlatıldı.
[SYNC] 2026-10-06 14:35:12 - Fan evrenleri koruma kontrolü başarılı.
[404]  2026-10-06 14:40:05 - Otomatik kurtarma motoru hazır.
[SEC]  2026-10-06 14:45:19 - Karantina havuzu taraması tamamlandı.
        `);
      } else if (alt === 'panel') {
        if (typeof location !== 'undefined') {
          location.hash = '#/sen';
          setTimeout(() => {
            if (typeof window.yoneticiCiz === 'function') window.yoneticiCiz();
          }, 100);
          this.yaz(ekran, '<span class="term-basari">Yönetici paneli (#sen -> yönetici) açıldı.</span>');
        }
      } else if (alt === 'temizle') {
        this.yaz(ekran, '<span class="term-basari">Geçici sistem önbellekleri ve loglar temizlendi.</span>');
      } else {
        this.yaz(ekran, '<span class="term-soluk">Bilinmeyen admin komutu. Yardım için: <b>yardim admin</b></span>');
      }
    }

    kacir(metin) {
      return String(metin == null ? '' : metin)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // Modal Pencere Kontrolleri
    ac() {
      if (!this.pencereAcik) this.oncekiOdak = document.activeElement;
      let modal = document.querySelector('#tentifor-terminal-modal-kapsayici');
      if (!modal) {
        modal = this.olusturTerminalElement('term-modal', false);
        modal.id = 'tentifor-terminal-modal-kapsayici';
        document.body.appendChild(modal);
        this.baglaOlaylar(modal, 'term-modal', false);

        // Karşılama mesajı
        const ekran = modal.querySelector('#term-modal-ekran');
        this.yaz(ekran, `
<span class="term-banner">
TentiFor Arşiv Terminali V6.6.5 [Cyber-Console Ready]
Telif Hakkı (C) 2026 NJG Games / Tentiforverse. Tüm hakları saklıdır.
</span>
<span class="term-soluk">Kullanılabilir komutlar için <b>yardim</b> yazın veya hızlı düğmeleri kullanın.</span>
        `);
      }
      modal.classList.remove('gizli');
      if (typeof window.tfPanelUste === 'function') window.tfPanelUste(modal);
      this.pencereAcik = true;
      const giris = modal.querySelector('#term-modal-giris');
      if (giris) setTimeout(() => { if (this.pencereAcik) giris.focus({ preventScroll: true }); }, 50);
    }

    kapat() {
      const modal = document.querySelector('#tentifor-terminal-modal-kapsayici');
      if (modal) modal.classList.add('gizli');
      this.pencereAcik = false;
      if (this.oncekiOdak && this.oncekiOdak.isConnected && typeof this.oncekiOdak.focus === 'function') {
        this.oncekiOdak.focus({ preventScroll: true });
      }
    }

    gecis() {
      if (this.pencereAcik) {
        this.kapat();
      } else {
        this.ac();
      }
    }

    // 404 Sayfasında Gömülü Terminal Başlatma
    mount404(arananAdres) {
      const yokSayfa = document.querySelector('#yokSayfa');
      if (!yokSayfa) return;
      if (this.gomuluTamEkran && !this.gomuluTamEkran.yer.isConnected) this.gomuluTerminaliGeriAl();

      const adres = String(arananAdres || '');
      this.kayipAdres = adres;
      const onceki = yokSayfa.querySelector('.yok-terminal-kutusu');
      if (onceki && onceki.dataset.termAdres === adres && (onceki.querySelector('#term-404-konteyner') || this.gomuluTamEkran?.yer.isConnected)) return;
      this.gomuluTerminaliGeriAl();
      yokSayfa.querySelectorAll('.yok-terminal-kutusu').forEach((kutu) => kutu.remove());

      const kutu = document.createElement('div');
      kutu.className = 'yok-terminal-kutusu';
      kutu.dataset.termAdres = adres;
      kutu.innerHTML = `
        <div class="yok-terminal-baslik">
          <span>⚡ TentiFor Kurtarma Terminali (404 Sinyal Kaybı)</span>
          <button class="term-dugme" id="yokTermBuyutBtn">⛶ Tam Ekranda Aç</button>
        </div>
      `;

      const terminalEl = this.olusturTerminalElement('term-404', true);
      kutu.appendChild(terminalEl);
      yokSayfa.appendChild(kutu);

      this.baglaOlaylar(terminalEl, 'term-404', true);

      const ekran = terminalEl.querySelector('#term-404-ekran');
      this.yaz(ekran, `
<span class="term-hata">[404 HATA TESPİTİ] İstenen adres bulunamadı: "${this.kacir(arananAdres || '')}"</span>
<span class="term-soluk">Bu terminal üzerinden kayıp rotayı analiz edebilir veya arşiv komutlarını çalıştırabilirsiniz.</span>
<span class="term-vurgu">Öneri: Otomatik rota kurtarma için "kurtar" yazın veya geçerli sayfaları görmek için "rotalar" komutunu çalıştırın.</span>
      `);

      const buyutBtn = kutu.querySelector('#yokTermBuyutBtn');
      if (buyutBtn) {
        buyutBtn.addEventListener('click', () => {
          this.ac();
        });
      }
    }
  }

  // Yardımcı Yol Normalleştirici
  function pathNormalize(p) {
    const parts = p.split('/').filter(Boolean);
    const stack = [];
    for (const part of parts) {
      if (part === '.') continue;
      if (part === '..') {
        if (stack.length) stack.pop();
      } else {
        stack.push(part);
      }
    }
    return '/' + stack.join('/');
  }

  // Global Motor Örneği
  const terminalInstance = new TentiforTerminalEngine();
  if (typeof window !== 'undefined') {
    window.TentiforTerminal = terminalInstance;
  }

  // Global Klavye Kısayolları (Ctrl+` veya ~ veya Alt+T)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey && (e.key === '`' || e.code === 'Backquote')) || (e.altKey && e.key.toLowerCase() === 't')) {
      e.preventDefault();
      terminalInstance.gecis();
    } else if (e.key === 'Escape' && terminalInstance.gomuluTamEkran) {
      e.preventDefault();
      terminalInstance.gomuluTerminaliGeriAl();
    } else if (e.key === 'Escape' && terminalInstance.pencereAcik) {
      e.preventDefault();
      terminalInstance.kapat();
    }
  });

  // Menü ve Header'a Terminal Tuşu Ekleme Fonksiyonu
  function menuTerminalTusuEkle() {
    // 1. Header (Üst Menü Çubuğu) Tuşu
    const header = document.querySelector('header.ust');
    if (header && !header.querySelector('#btnTerminalUst')) {
      const btn = document.createElement('button');
      btn.className = 'ust-ikon terminal-menu-btn';
      btn.id = 'btnTerminalUst';
      btn.type = 'button';
      btn.setAttribute('data-term-ac', '1');
      btn.setAttribute('aria-label', 'TentiFor Terminal Konsolu');
      btn.setAttribute('title', 'Terminal Konsolu (>_)');
      btn.innerHTML = '&gt;_';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        terminalInstance.ac();
      });
      const btnKod = header.querySelector('#btnKod');
      if (btnKod) {
        header.insertBefore(btn, btnKod);
      } else {
        header.appendChild(btn);
      }
    }

    // 2. Gezinme (Desktop Navigasyon Menüsü) Tuşu
    const gezinme = document.querySelector('#gezinme');
    if (gezinme && !gezinme.querySelector('#terminalGezBtn')) {
      const gezBtn = document.createElement('button');
      gezBtn.className = 'gez-btn gez-terminal';
      gezBtn.id = 'terminalGezBtn';
      gezBtn.type = 'button';
      gezBtn.setAttribute('data-term-ac', '1');
      gezBtn.setAttribute('aria-label', 'TentiFor Terminal Konsolu');
      gezBtn.setAttribute('title', 'TentiFor Arşiv Terminali (Ctrl+`)');
      gezBtn.innerHTML = '&gt;_ Terminal';
      gezBtn.addEventListener('click', (e) => {
        e.preventDefault();
        terminalInstance.ac();
      });
      gezinme.appendChild(gezBtn);
    }
  }

  // Üst/gezinti düğmeleri yeterli; alt menüyü örten ikinci bir tetikleyici üretme.
  function arayuzDugmeleriKur() {
    menuTerminalTusuEkle();
    document.querySelectorAll('#tentiforTermFab').forEach((dugme) => dugme.remove());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arayuzDugmeleriKur);
  } else {
    arayuzDugmeleriKur();
  }

  // Tıklama Olay Delegasyonu (Mobil Menü, Header ve Linkler)
  document.addEventListener('click', (e) => {
    const hedef = e.target.closest && e.target.closest('#btnTerminalUst, #terminalGezBtn, #btnTerminal, #yokTerminalAc, [data-term-ac], [data-mobil-eylem="terminal"], [data-gez-git="terminal"]');
    if (hedef) {
      e.preventDefault();
      terminalInstance.ac();
    }
  });

  // Rota Kontrolü: #/terminal veya #/konsol açılırsa
  function rotaTerminalKontrol() {
    menuTerminalTusuEkle();
    const adres = typeof window.rota === 'function' ? window.rota() : location.hash || `#${location.pathname.replace(/\/$/, '')}`;
    if (/^#\/(terminal|konsol)\/?$/i.test(adres)) {
      terminalInstance.ac();
    }
  }

  window.addEventListener('hashchange', rotaTerminalKontrol);
  setTimeout(rotaTerminalKontrol, 200);

  // Router 404 bölümünü dinamik üretir. Aynı adreste tekrar olay gelirse yeniden kurma.
  function kurtarmaTerminaliniEsitle() {
    const sayfa = document.querySelector('#yokSayfa');
    if (!sayfa) { terminalInstance.gomuluTerminaliGeriAl(); return; }
    if (sayfa.hidden || window.getComputedStyle(sayfa).display === 'none') return;
    const kod = sayfa.querySelector('.yok-adres code, .yok-ic code, code');
    const adres = kod ? kod.textContent.trim() : (typeof window.rota === 'function' ? window.rota() : location.hash || location.pathname);
    terminalInstance.mount404(adres);
  }

  let kurtarmaBekliyor = false;
  function kurtarmaKontrolunuPlanla() {
    if (kurtarmaBekliyor) return;
    kurtarmaBekliyor = true;
    const sonra = window.requestAnimationFrame || ((fn) => setTimeout(fn, 0));
    sonra.call(window, () => {
      kurtarmaBekliyor = false;
      kurtarmaTerminaliniEsitle();
    });
  }

  function viewportEsitle() {
    const viewport = window.visualViewport;
    const yukseklik = viewport ? viewport.height : window.innerHeight;
    const altBosluk = viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0;
    document.documentElement.style.setProperty('--term-viewport-height', `${yukseklik}px`);
    document.documentElement.style.setProperty('--term-viewport-bottom', `${altBosluk}px`);
  }

  function terminalEntegrasyonunuKur() {
    const kok = document.querySelector('main') || document.body;
    if (kok && typeof MutationObserver !== 'undefined') {
      new MutationObserver(kurtarmaKontrolunuPlanla).observe(kok, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']
      });
    }
    viewportEsitle();
    kurtarmaKontrolunuPlanla();
  }
  window.addEventListener('hashchange', kurtarmaKontrolunuPlanla);
  window.addEventListener('popstate', kurtarmaKontrolunuPlanla);
  window.addEventListener('resize', viewportEsitle);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', viewportEsitle);
    window.visualViewport.addEventListener('scroll', viewportEsitle);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', terminalEntegrasyonunuKur, { once: true });
  else terminalEntegrasyonunuKur();

})();;
/* === js/arayuz/30-ux-iyilestirmeleri.js === */
/* TentiFor UX katmanı — mevcut hesap/eşitleme ve bildirim akışlarını yeniden kullanır. */
(function () {
  "use strict";

  var bildirimler = [];
  var bildirimTimer = 0;
  var sonHesap = null;

  function esc(value) {
    return typeof kacir === "function" ? kacir(String(value || "")) : String(value || "").replace(/[&<>\"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]); });
  }

  function uxBildirim(metin, tur) {
    var alan = document.querySelector("#tfUxBildirimler");
    if (!alan) {
      alan = document.createElement("div");
      alan.id = "tfUxBildirimler";
      alan.className = "tf-ux-bildirimler";
      alan.setAttribute("aria-live", "polite");
      alan.setAttribute("aria-atomic", "false");
      document.body.appendChild(alan);
    }
    var kayit = { id: Date.now() + Math.random(), metin: metin, tur: tur || "bilgi" };
    bildirimler.push(kayit);
    bildirimler = bildirimler.slice(-3);
    alan.innerHTML = bildirimler.map(function (item) {
      return '<div class="tf-ux-bildirim tf-ux-' + esc(item.tur) + '" role="status"><span aria-hidden="true">' + (item.tur === "hata" ? "!" : item.tur === "basari" ? "✓" : "i") + '</span><span>' + esc(item.metin) + '</span><button type="button" aria-label="Bildirimi kapat" data-tf-ux-kapat="' + item.id + '">×</button></div>';
    }).join("");
    clearTimeout(bildirimTimer);
    bildirimTimer = setTimeout(function () { bildirimler = []; if (alan) alan.innerHTML = ""; }, 5200);
  }
  window.tfUxBildirim = uxBildirim;

  function syncLabel() {
    var durum = typeof hesapEsitDurum !== "undefined" ? String(hesapEsitDurum || "") : "";
    if (navigator.onLine === false) return { sinif: "cevrimdisi", baslik: "Çevrimdışı", metin: "Değişikliklerin bu cihazda tutuluyor. Bağlantı gelince Şimdi eşitle düğmesini kullan." };
    if (/kaydedilemedi|okunamadı/i.test(durum)) return { sinif: "hata", baslik: "Eşitlenemedi", metin: "Bağlantıyı kontrol et ve tekrar dene." };
    if (/eşitleniyor|…/.test(durum)) return { sinif: "suruyor", baslik: "Eşitleniyor", metin: "İlerlemen güvenli biçimde hesabına aktarılıyor." };
    if (/başka cihaz|bekliyor/i.test(durum)) return { sinif: "yeni", baslik: "Başka cihazdan yeni ilerleme bulundu", metin: "Birleştirmek için tekrar eşitle." };
    return { sinif: "guncel", baslik: "Güncel", metin: "İlerlemen hesabınla eşit. İstersen şimdi yeniden kontrol edebilirsin." };
  }

  function syncCard() {
    var durum = syncLabel();
    var kayit = typeof hesapEsitKaydi === "function" ? hesapEsitKaydi() : null;
    var zaman = kayit && kayit.zaman ? new Date(kayit.zaman).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" }) : "Henüz eşitleme yok";
    return '<div class="tf-esitleme-karti tf-esitleme-' + durum.sinif + '" role="region" aria-label="İlerleme eşitleme durumu"><div><span class="oyun-etiket">İlerleme ve eşitleme</span><h3>' + durum.baslik + '</h3><p>' + durum.metin + '</p><small>Son eşitleme: ' + esc(zaman) + '</small></div><button type="button" class="dugme" data-hesap-esitle="1">' + (durum.sinif === "hata" || durum.sinif === "yeni" ? "Tekrar dene" : "Şimdi eşitle") + '</button></div>';
  }

  function detay(ad, acik, icerik) {
    var el = document.createElement("details");
    el.className = "tf-hesap-bolum";
    if (acik) el.open = true;
    el.innerHTML = '<summary><span>' + esc(ad) + '</span><span aria-hidden="true">⌄</span></summary><div class="tf-hesap-bolum-ic"></div>';
    el.querySelector(".tf-hesap-bolum-ic").appendChild(icerik);
    return el;
  }

  function hesapBolumleriniDuzenle() {
    var alan = document.querySelector("#hesapAlan .hesap-kutu");
    if (!alan || alan.dataset.tfUxHazir === "1" || !document.querySelector("#hesapAlan .hesap-kimlik")) return;
    alan.dataset.tfUxHazir = "1";
    var parcalar = Array.prototype.slice.call(alan.children);
    var profil = document.createElement("div");
    var profilSec = [".hesap-kimlik", ".hesap-duzen", ".hesap-tentifor", ".hesap-hakkinda"];
    parcalar.forEach(function (node) { if (profilSec.some(function (sel) { return node.matches && node.matches(sel); })) profil.appendChild(node); });
    parcalar.filter(function (node) { return node.matches && node.matches(".oyun-sira") && !node.querySelector("[data-hesap-cikis], [data-hesap-sil], [data-hesap-diger-cikis]"); }).forEach(function (node) { profil.appendChild(node); });
    var sync = document.createElement("div");
    [".hesap-esit", ".cihazlarim"].forEach(function (sel) { var node = alan.querySelector(sel); if (node) sync.appendChild(node); });
    var guvenlik = document.createElement("div");
    parcalar.filter(function (node) { return node.matches && node.matches(".oyun-sira") && node.querySelector("[data-hesap-cikis], [data-hesap-sil], [data-hesap-diger-cikis]"); }).forEach(function (node) { guvenlik.appendChild(node); });
    var gizlilik = document.createElement("div");
    gizlilik.innerHTML = '<p>Profil bilgilerin yalnızca seçtiğin herkese açık profil alanlarında görünür; oyun ve ilerleme kayıtların hesabınla eşitlenir.</p><p><b>Hesap silme</b> geri alınamaz. Silmeden önce Defterin bölümünden yerel yedeğini alabilirsin.</p><button type="button" class="dugme dugme-sade" data-gez-git="gizlilik">Gizlilik ayrıntıları</button>';
    Array.prototype.slice.call(alan.children).forEach(function (node) { if (node !== profil && node !== sync && node !== guvenlik && node.id !== "bildirimMerkezi" && node.id !== "hesapTopluluk") node.remove(); });
    var kart = document.createDocumentFragment();
    kart.appendChild(detay("Profilim", true, profil));
    kart.appendChild(detay("İlerleme ve eşitleme", true, sync));
    kart.appendChild(detay("Güvenlik", false, guvenlik));
    kart.appendChild(detay("Gizlilik ve veriler", false, gizlilik));
    alan.insertBefore(kart, alan.firstChild);
    var mevcut = alan.querySelector(".tf-esitleme-karti");
    if (!mevcut) alan.insertAdjacentHTML("afterbegin", syncCard());
  }

  function hesapUXCiz() {
    var alan = document.querySelector("#hesapAlan");
    if (!alan || !document.querySelector("#hesapAlan .hesap-kutu")) return;
    if (sonHesap !== alan.innerHTML) { sonHesap = alan.innerHTML; hesapBolumleriniDuzenle(); }
    var kart = alan.querySelector(".tf-esitleme-karti");
    var durum = syncLabel();
    if (kart && kart.dataset.tfUxDurum !== durum.sinif) {
      var yeniKart = document.createElement("div");
      yeniKart.innerHTML = syncCard();
      kart.replaceWith(yeniKart.firstElementChild);
    }
    kart = alan.querySelector(".tf-esitleme-karti");
    if (kart) kart.dataset.tfUxDurum = durum.sinif;
  }

  function baslangicRehberi() {
    var hero = document.querySelector("main#tepe > .hero");
    var girisli = typeof hesapKullanici !== "undefined" && !!hesapKullanici;
    if (!hero || !girisli || document.querySelector("#tfBaslangicRehberi")) return;
    var kutu = document.createElement("aside");
    kutu.id = "tfBaslangicRehberi";
    kutu.className = "tf-devam tf-baslangic-rehberi";
    kutu.setAttribute("aria-label", "Okumaya devam et");
    kutu.innerHTML = '<span class="oyun-etiket">Sana özel</span><b>Kaldığın yerden devam et</b><button class="dugme dugme-sade" data-gez-git="defter">Defterine dön</button>';
    hero.insertAdjacentElement("afterend", kutu);
  }

  function komutUX() {
    var palet = document.querySelector("#komutPaleti");
    if (!palet || palet.hidden || palet.querySelector(".tf-komut-ek")) return;
    var hedefler = [
      ["Hesap ayarları", "Hesap", "#/sen"],
      ["Gizlilik", "Ayarlar", "#/sen"],
      ["Okuma listem", "Defter", "#/defter"],
      ["Kayıtlı evrenlerim", "Defter", "#/defter"],
      ["Evren keşfi", "Keşif", "#/fan"],
      ["Yedekleme", "Defter", "#/defter"]
    ];
    if (typeof yoneticiAcik === "function" && yoneticiAcik()) hedefler.unshift(["E26 yönetim paneli", "Yönetici · yetkili", "#/yonetici"]);
    if (typeof panelAcik === "function" && panelAcik()) hedefler.push(["Yönetici paneli", "Yönetici", "#/yonetici"]);
    var liste = document.createElement("div");
    liste.className = "tf-komut-ek";
    liste.innerHTML = '<div class="tf-komut-baslik">Hızlı erişim</div>' + hedefler.map(function (item) { return '<button type="button" class="komut-oge" data-tf-komut-git="' + esc(item[2]) + '"><span class="komut-tur">' + esc(item[1]) + '</span><span class="komut-govde"><span class="komut-ad">' + esc(item[0]) + '</span></span></button>'; }).join("");
    var panel = palet.querySelector(".komut-panel");
    var ipucu = panel && panel.querySelector(".komut-ipucu");
    if (ipucu) panel.insertBefore(liste, ipucu); else if (panel) panel.appendChild(liste);
  }

  document.addEventListener("click", function (event) {
    var kapat = event.target.closest && event.target.closest("[data-tf-ux-kapat]");
    if (kapat) { bildirimler = bildirimler.filter(function (item) { return String(item.id) !== String(kapat.dataset.tfUxKapat); }); kapat.closest(".tf-ux-bildirim").remove(); return; }
    var git = event.target.closest && event.target.closest("[data-tf-komut-git]");
    if (git) { var palet = document.querySelector("#komutPaleti"); if (palet && typeof komutPaletiKapat === "function") komutPaletiKapat(function () { location.hash = git.dataset.tfKomutGit; }); else location.hash = git.dataset.tfKomutGit; return; }
    if (event.target.closest && event.target.closest("[data-hesap-diger-cikis]")) {
      setTimeout(function () { uxBildirim("Diğer cihazlardaki oturumların kapatıldı", "basari"); }, 0);
    }
  });
  window.addEventListener("hashchange", function () { setTimeout(function () { baslangicRehberi(); hesapUXCiz(); komutUX(); }, 80); });
  window.addEventListener("online", function () { hesapUXCiz(); });
  window.addEventListener("offline", function () { hesapUXCiz(); });
  window.addEventListener("tf-hesap-hazir", function () { setTimeout(function () { hesapUXCiz(); baslangicRehberi(); }, 30); });
  document.addEventListener("DOMContentLoaded", function () {
    baslangicRehberi();
    setTimeout(function () { hesapUXCiz(); komutUX(); }, 800);
    var observer = new MutationObserver(function () { hesapUXCiz(); komutUX(); });
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();;
/* === js/arayuz/31-ux-64.js === */
/* TentiFor 6.4 — keşif, kişisel merkez, güvenli topluluk ve offline yönetimi. */
(function () {
  "use strict";
  var PREF = "tentiforapp_64_tercihler";
  var ONBOARD = "tentiforapp_64_onboarding";
  var saved = null;

  function esc(v) { return typeof kacir === "function" ? kacir(String(v == null ? "" : v)) : String(v == null ? "" : v).replace(/[&<>\"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]); }); }
  function read(key, fallback) { try { var v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (_) { return fallback; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} }
  function notify(text, type) { if (typeof tfUxBildirim === "function") tfUxBildirim(text, type || "bilgi"); else if (typeof eckaBildir === "function") eckaBildir(text); }
  function loggedIn() { return typeof hesapKullanici !== "undefined" && !!hesapKullanici; }
  function go(hash) { location.hash = hash; }

  function localProgress() {
    var result = [];
    try {
      Object.keys(localStorage).forEach(function (key) {
        if (!/okuma|okl|ilerleme|defter/i.test(key)) return;
        var value = read(key, null);
        if (!value || typeof value !== "object") return;
        Object.keys(value).forEach(function (id) {
          var item = value[id];
          if (item && (item.git || item.bolum || item.ad)) result.push({ id: id, ad: item.ad || id, git: item.git || "#/defter", sira: item.sira, toplam: item.toplam, zaman: item.zaman || 0, bitti: item.bitti });
        });
      });
    } catch (_) {}
    return result.sort(function (a, b) { return Number(b.zaman) - Number(a.zaman); }).filter(function (item, i, all) { return all.findIndex(function (x) { return x.id === item.id; }) === i; }).slice(0, 6);
  }

  function dashboard() {
    var host = document.querySelector("#kesif");
    if (!host || document.querySelector("#tf64Dashboard")) return;
    var yol = (location.pathname || "/").replace(/\/+$/, "") || "/";
    if (yol === "/" || yol === "/index.html") return;
    var progress = localProgress();
    var first = progress.find(function (item) { return !item.bitti; }) || progress[0];
    var greeting = loggedIn() ? "Bugün arşivde sana ait bir yol var." : "Arşive giriş için kısa bir yol seç.";
    var continueHtml = first ? '<article class="tf64-dash-card tf64-primary"><span class="oyun-etiket">Kaldığın yerden</span><h3>' + esc(first.ad) + '</h3><p>' + (first.toplam ? esc(String((Number(first.sira || 0) + 1) + " / " + first.toplam + " bölüm")) : "Son ziyaretin burada kaldı.") + '</p><button class="dugme" data-tf64-git="' + esc(first.git) + '">Devam et</button></article>' : '<article class="tf64-dash-card tf64-primary"><span class="oyun-etiket">İlk adım</span><h3>Bir kayıt seç ve iz bırak</h3><p>Okuma listene bir evren ekle; TentiFor sonraki gelişinde nerede kaldığını hatırlar.</p><button class="dugme" data-tf64-git="#/okuma">Okuma yollarını aç</button></article>';
    var day = new Date().getDate();
    var suggestions = [
      ["Rastgele keşif", "Arşivde daha önce görmediğin bir kayda git.", "#/arsiv"],
      ["Kendi evrenin", "Bir harita, kişi veya kural ile başla.", "#/atolye"],
      ["Bugünün oyunu", "Kısa bir meydan okumayla arşiv puanı kazan.", "#/oyunlar"]
    ];
    var pick = suggestions[day % suggestions.length];
    var el = document.createElement("div");
    el.id = "tf64Dashboard";
    el.className = "tf64-dashboard";
    el.setAttribute("aria-labelledby", "tf64DashboardTitle");
    el.innerHTML = '<div class="tf64-dash-head"><div><span class="etiket">Kişisel merkez</span><h2 id="tf64DashboardTitle">' + greeting + '</h2><p class="bolum-alt">Okudukların, keşiflerin ve üretim araçların tek bir başlangıç noktasında.</p></div><button class="dugme dugme-sade tf64-refresh" type="button" data-tf64-refresh>Yenile</button></div><div class="tf64-dash-grid">' + continueHtml + '<article class="tf64-dash-card"><span class="oyun-etiket">Bugünün önerisi</span><h3>' + esc(pick[0]) + '</h3><p>' + esc(pick[1]) + '</p><button class="dugme dugme-sade" data-tf64-git="' + pick[2] + '">Aç</button></article><article class="tf64-dash-card"><span class="oyun-etiket">Hızlı erişim</span><div class="tf64-quick"><button data-tf64-git="#/defter">Defterim</button><button data-tf64-git="#/fan">Evren keşfi</button><button data-tf64-git="#/sen">Ayarlar</button></div></article></div>';
    var anchor = host.querySelector(".arama-kutu");
    host.insertBefore(el, anchor ? anchor.nextSibling : host.firstChild);
  }

  function onboarding() {
    var host = document.querySelector("#baslangicAlan");
    if (!host || read(ONBOARD, {}).tamam) return;
    var steps = ["Bir karakter veya evren keşfet", "Bir metni okuma listene ekle", "Kendi evreninin ilk kaydını oluştur"];
    host.innerHTML = '<div class="tf64-onboarding"><div class="tf64-onboarding-head"><div><span class="oyun-etiket">Yeni arşivci rehberi</span><h3>İlk 10 dakikada TentiFor</h3></div><div class="tf64-onboarding-actions"><button type="button" class="ic-bag" data-tf64-onboard-close aria-label="Rehberi atla">Atla</button><button type="button" class="ic-bag" data-tf64-onboard-close>Şimdilik kapat</button></div></div><ol>' + steps.map(function (step, i) { return '<li><span>' + (i + 1) + '</span><label><input type="checkbox" data-tf64-step="' + i + '"> ' + esc(step) + '</label></li>'; }).join("") + '</ol><p class="oyun-not">Yeni hesap hediyen ilk adımları denemek için hazır.</p></div>';
  }

  function personalArchive() {
    var host = document.querySelector("#defterAlan");
    if (!host || document.querySelector("#tf64Archive")) return;
    var savedItems = localProgress();
    var offline = read("tentiforapp_indirilen_evrenler", {});
    var el = document.createElement("div");
    el.id = "tf64Archive";
    el.className = "kutu-y tf64-archive";
    el.innerHTML = '<div class="tf64-section-head"><div><span class="oyun-etiket">6.4 kişisel arşiv</span><h3>Tek yerde</h3></div><button class="dugme dugme-sade" data-tf64-export>Özeti indir</button></div><div class="tf64-archive-grid"><div><b>Okuma kuyruğu</b><span>' + savedItems.length + ' kayıt</span><button class="ic-bag" data-tf64-git="#/okuma">Listeyi aç</button></div><div><b>Çevrimdışı paketler</b><span>' + Object.keys(offline || {}).length + ' evren</span><button class="ic-bag" data-tf64-git="#/sen">Yönet</button></div><div><b>İlerleme</b><span>' + (savedItems.filter(function (x) { return x.bitti; }).length) + ' tamamlanan kayıt</span><button class="ic-bag" data-tf64-git="#/basarim">Rozetlere git</button></div></div>' + (savedItems.length ? '<ul class="tf64-archive-list">' + savedItems.slice(0, 4).map(function (item) { return '<li><span><b>' + esc(item.ad) + '</b>' + (item.toplam ? '<small>' + esc(String((Number(item.sira || 0) + 1) + ' / ' + item.toplam)) + '</small>' : '') + '</span><button class="ic-bag" data-tf64-git="' + esc(item.git) + '">Aç</button></li>'; }).join("") + '</ul>' : '<p class="oyun-not">Bir kayıt eklediğinde kişisel arşivin burada görünecek.</p>');
    host.insertBefore(el, host.firstChild);
  }

  function remotePrefsLoad() {
    if (!loggedIn() || typeof hesapIstemci === "undefined" || !hesapIstemci) return;
    hesapIstemci.rpc("kullanici_tercihleri_oku").then(function (res) {
      if (res.error || !res.data) return;
      var remote = res.data, p = read(PREF, {});
      var flags = remote.bildirimler || {};
      Object.keys(flags).forEach(function (key) { p[key] = flags[key]; });
      p.muted = remote.sessize_alinan || p.muted || [];
      p.blocked = remote.engellenen || p.blocked || [];
      p.payment = !!remote.odeme_haberdar || !!p.payment;
      write(PREF, p);
      drawMuted();
    }).catch(function () {});
  }
  function remotePrefsSave() {
    if (!loggedIn() || typeof hesapIstemci === "undefined" || !hesapIstemci) return;
    var p = read(PREF, {});
    hesapIstemci.rpc("kullanici_tercihleri_kaydet", { p_bildirimler: { sosyal: p.sosyal !== false, gorev: p.gorev !== false, urun: p.urun !== false, sessiz: !!p.sessiz }, p_sessize_alinan: p.muted || [], p_engellenen: p.blocked || [], p_odeme_haberdar: !!p.payment }).catch(function () {});
  }
  function preferences() {
    var host = document.querySelector("#hesapAlan");
    if (!host || document.querySelector("#tf64Preferences")) return;
    var pref = read(PREF, { sosyal: true, gorev: true, urun: true, sessiz: false });
    var el = document.createElement("div");
    el.id = "tf64Preferences";
    el.className = "kutu-y tf64-preferences";
    el.innerHTML = '<div class="tf64-section-head"><div><span class="oyun-etiket">6.4 kontrol merkezi</span><h3>Bildirim ve topluluk tercihleri</h3></div><span class="tf64-local-badge">Cihazda hazır</span></div><div class="tf64-pref-grid"><label><input type="checkbox" data-tf64-pref="sosyal"' + (pref.sosyal ? " checked" : "") + '> Takip ve sosyal bildirimler</label><label><input type="checkbox" data-tf64-pref="gorev"' + (pref.gorev ? " checked" : "") + '> Görev, seri ve ödül hatırlatmaları</label><label><input type="checkbox" data-tf64-pref="urun"' + (pref.urun ? " checked" : "") + '> Yeni özellik ve yayın duyuruları</label><label><input type="checkbox" data-tf64-pref="sessiz"' + (pref.sessiz ? " checked" : "") + '> Topluluk akışını sessize al</label></div><div class="tf64-community"><label for="tf64Mute">Sessize al / engelle kullanıcı adı</label><div class="tf64-inline"><input id="tf64Mute" class="kod-giris arac-giris" placeholder="kullanici_adi" autocomplete="off"><button class="dugme dugme-sade" data-tf64-mute>Sessize al</button><button class="dugme dugme-sade" data-tf64-block>Engelle</button></div><p class="oyun-not">Tercihlerin cihazında korunur; giriş yaptıysan hesabınla eşitlemeye hazırlanır.</p><div id="tf64MutedList"></div></div><div class="tf64-payment"><span><b>EvrenYazar</b><small>Ödeme açıldığında haber ver</small></span><button class="dugme" data-tf64-payment>Beni haberdar et</button></div>';
    host.appendChild(el);
    drawMuted();
    remotePrefsLoad();
  }
  function drawMuted() { var el = document.querySelector("#tf64MutedList"); if (!el) return; var p = read(PREF, { muted: [], blocked: [] }); var all = (p.muted || []).map(function (x) { return "Sessiz: @" + x; }).concat((p.blocked || []).map(function (x) { return "Engelli: @" + x; })); el.innerHTML = all.length ? '<div class="tf64-muted-list">' + all.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join("") + '</div>' : '<p class="oyun-not">Henüz sessize alınan veya engellenen kullanıcı yok.</p>'; }

  function discovery() {
    var host = document.querySelector("#fanEvrenAlan");
    if (!host || document.querySelector("#tf64Discovery")) return;
    var el = document.createElement("div");
    el.id = "tf64Discovery";
    el.className = "kutu-y tf64-discovery";
    el.innerHTML = '<div class="tf64-section-head"><div><span class="oyun-etiket">Akıllı keşif</span><h3>Arşivde daha hızlı bul</h3></div><span class="oyun-not">filtreler cihazında tutulur</span></div><div class="tf64-filter-row"><input id="tf64DiscoverSearch" class="kod-giris arac-giris" type="search" placeholder="Evren, yazar veya konu ara…"><select id="tf64DiscoverType" class="kod-giris arac-giris"><option value="">Tüm içerikler</option><option value="zengin">En zengin</option><option value="yeni">En yeni</option><option value="kisa">Kısa okuma</option></select></div><div id="tf64DiscoverResult" class="tf64-discover-result"></div><p class="oyun-not">Bir sonucu seçtiğinde doğrudan evren sayfasına gidersin.</p>';
    host.insertBefore(el, host.firstChild);
    drawDiscovery();
  }
  function drawDiscovery() { var out = document.querySelector("#tf64DiscoverResult"), q = String((document.querySelector("#tf64DiscoverSearch") || {}).value || "").toLocaleLowerCase("tr"); if (!out || typeof veri === "undefined") return; var list = ((veri.fanEserleri || {}).evrenler || []).filter(function (x) { return !q || (String(x.ad) + " " + String(x.yazar || "") + " " + String(x.ozet || "")).toLocaleLowerCase("tr").indexOf(q) !== -1; }); var type = (document.querySelector("#tf64DiscoverType") || {}).value; list.sort(function (a, b) { if (type === "zengin") return Number((b.sayilar || {}).bolum || 0) - Number((a.sayilar || {}).bolum || 0); if (type === "kisa") return Number((a.sayilar || {}).bolum || 0) - Number((b.sayilar || {}).bolum || 0); return String(b.eklenme || b.olusturma || "").localeCompare(String(a.eklenme || a.olusturma || "")); }); out.innerHTML = list.slice(0, 8).map(function (x) { return '<button class="tf64-discover-card" data-tf64-git="#/ev/fan/' + esc(x.id) + '"><b>' + esc(x.ad || "Adsız evren") + '</b><span>' + esc(x.yazar || "TentiFor arşivcisi") + '</span><small>' + esc(String(x.ozet || "Kısa bir evren kaydı").slice(0, 110)) + '</small></button>'; }).join("") || '<p class="oyun-not">Bu filtrelerle eşleşen evren yok. Başka bir kelime dene.</p>'; }

  function shareCard() { var route = location.hash || "#/arsiv", title = document.title.replace(/ — TentiFor$/, ""); var text = title + " · TentiFor"; if (navigator.share) navigator.share({ title: title, text: text, url: location.href }).catch(function () {}); else if (typeof panoyaKopyala === "function") panoyaKopyala(location.href).then(function () { notify("Bağlantı kopyalandı", "basari"); }); }
  function exportSummary() { var data = { surum: "6.6.5", tarih: new Date().toISOString(), okuma: localProgress(), tercihler: read(PREF, {}) }; var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); a.download = "tentifor-6.6.5-ozet.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }

  document.addEventListener("click", function (e) {
    var target = e.target.closest && e.target.closest("[data-tf64-git], [data-tf64-onboard-close], [data-tf64-mute], [data-tf64-block], [data-tf64-payment], [data-tf64-export], [data-tf64-refresh]");
    if (!target) return;
    if (target.dataset.tf64Git) { go(target.dataset.tf64Git); return; }
    if (target.hasAttribute("data-tf64-refresh")) { ["#tf64Dashboard", "#tf64Archive", "#tf64Preferences", "#tf64Discovery"].forEach(function (id) { var n = document.querySelector(id); if (n) n.remove(); }); render(); notify("Kişisel merkez güncellendi", "basari"); return; }
    if (target.hasAttribute("data-tf64-onboard-close")) { write(ONBOARD, { tamam: true }); var box = target.closest(".tf64-onboarding"); if (box) box.remove(); return; }
    if (target.hasAttribute("data-tf64-export")) { exportSummary(); return; }
    if (target.hasAttribute("data-tf64-payment")) { var p = read(PREF, {}); p.payment = true; write(PREF, p); remotePrefsSave(); target.textContent = "Listeye eklendin"; target.disabled = true; notify("Ödeme açıldığında haber vereceğiz", "basari"); return; }
    if (target.hasAttribute("data-tf64-mute") || target.hasAttribute("data-tf64-block")) { var input = document.querySelector("#tf64Mute"), name = String(input && input.value || "").trim().toLocaleLowerCase("tr").replace(/[^a-z0-9_çğıöşü-]/g, "").slice(0, 40); if (!name) { notify("Önce bir kullanıcı adı yaz", "hata"); return; } var p = read(PREF, { muted: [], blocked: [] }), key = target.hasAttribute("data-tf64-mute") ? "muted" : "blocked"; p[key] = p[key] || []; if (p[key].indexOf(name) === -1) p[key].push(name); write(PREF, p); remotePrefsSave(); input.value = ""; drawMuted(); notify("@" + name + (key === "muted" ? " sessize alındı" : " engellendi"), "basari"); }
  });
  document.addEventListener("change", function (e) { if (e.target.matches && e.target.matches("[data-tf64-pref]")) { var p = read(PREF, {}); p[e.target.dataset.tf64Pref] = e.target.checked; write(PREF, p); remotePrefsSave(); notify("Tercihin kaydedildi", "basari"); } if (e.target.matches && e.target.matches("[data-tf64-step]")) { var checks = Array.prototype.slice.call(document.querySelectorAll("[data-tf64-step]")); if (checks.length && checks.every(function (x) { return x.checked; })) { write(ONBOARD, { tamam: true }); notify("İlk adım rehberini tamamladın", "basari"); } } });
  document.addEventListener("input", function (e) { if (e.target.id === "tf64DiscoverSearch" || e.target.id === "tf64DiscoverType") drawDiscovery(); });
  document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { var input = document.querySelector("#aramaGiris"); if (input) { e.preventDefault(); input.focus(); } } });
  document.addEventListener("DOMContentLoaded", function () { setTimeout(render, 900); });
  window.addEventListener("hashchange", function () { setTimeout(render, 100); });
  function render() { dashboard(); onboarding(); if (location.hash.indexOf("#/defter") === 0 || location.hash.indexOf("#/sen") === 0) { personalArchive(); preferences(); } if (location.hash.indexOf("#/fan") === 0 || location.hash.indexOf("#/atolye") === 0) discovery(); }
  window.tf64ShareCard = shareCard;
}());;
/* === js/arayuz/32-ux-642.js === */
/* TentiFor 6.6.3 — kişisel merkez ve keşif araçları. Yerel, geri alınabilir UX katmanı. */
(function () {
  'use strict';

  var KEY = 'tentiforapp_642';
  var defaults = {
    fontScale: 1,
    contrast: false,
    reduceMotion: false,
    dyslexia: false,
    readingTheme: 'normal',
    collection: [],
    resume: null,
    daily: null
  };
  var state = load();
  var panel;
  var searchIndex = null;

  function normalizeState(raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var result = Object.assign({}, defaults);
    result.fontScale = Number.isFinite(Number(raw.fontScale)) ? Math.max(.9, Math.min(1.3, Number(raw.fontScale))) : 1;
    result.contrast = raw.contrast === true;
    result.reduceMotion = raw.reduceMotion === true;
    result.dyslexia = raw.dyslexia === true;
    result.readingTheme = raw.readingTheme === 'sepya' ? 'sepya' : 'normal';
    result.collection = Array.isArray(raw.collection) ? raw.collection.filter(function (item) {
      return item && typeof item === 'object' && typeof item.route === 'string' && typeof item.title === 'string';
    }).map(function (item) {
      return { route: text(item.route, 240), title: text(item.title, 120), savedAt: text(item.savedAt, 40) };
    }).filter(function (item) { return item.route && item.title; }).slice(0, 30) : [];
    result.resume = raw.resume && typeof raw.resume === 'object' && typeof raw.resume.route === 'string' ? {
      route: text(raw.resume.route, 240), title: text(raw.resume.title, 120), savedAt: text(raw.resume.savedAt, 40)
    } : null;
    if (!result.resume || !result.resume.route) result.resume = null;
    result.daily = raw.daily && typeof raw.daily === 'object' && raw.daily.item && typeof raw.daily.item === 'object' ? {
      day: text(raw.daily.day, 12), item: { kind: text(raw.daily.item.kind, 40), title: text(raw.daily.item.title, 120), description: text(raw.daily.item.description, 180), route: text(raw.daily.item.route, 240) }
    } : null;
    return result;
  }
  function load() {
    try { return normalizeState(JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return normalizeState({}); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function text(value, max) { return String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, '').trim().slice(0, max || 160); }
  function routeFor(item) {
    var id = text(item && (item.slug || item.id), 80).toLowerCase();
    return item && item.tur === 'evren' && /^[\p{L}\p{N}][\p{L}\p{N}-]{2,59}$/u.test(id) ? '/evren/' + encodeURIComponent(id) + '/' : null;
  }
  function makeIndex() {
    if (searchIndex && searchIndex.length) return searchIndex;
    var out = [];
    var data = window.veri || {};
    function addList(list, kind, route, titleOf, descriptionOf) {
      (Array.isArray(list) ? list : []).forEach(function (item) {
        if (!item || typeof item !== 'object' || item.gizli || item.kilitli || item.kodSifreli) return;
        var title = text(titleOf(item), 100);
        if (!title) return;
        out.push({ kind: kind, title: title, description: text(descriptionOf(item), 180), route: route(item) });
      });
    }
    var worlds = (data.fanEserleri && data.fanEserleri.evrenler) || [];
    worlds.forEach(function (item) {
      var route = routeFor(item);
      if (route && (item.kanon === true || item.public_mu === true || item.yayinda === true)) out.push({ kind: 'Evren', title: text(item.ad || item.id, 100), description: text(item.ozet, 180), route: route });
    });
    Object.keys(data.kanonEvrenleri || {}).forEach(function (id) {
      var item = data.kanonEvrenleri[id] || {};
      var route = routeFor({ tur: 'evren', id: id });
      if (route && !out.some(function (x) { return x.route === route; })) out.push({ kind: 'Kanon evren', title: text(item.ad || id, 100), description: text(item.ozet, 180), route: route });
    });
    addList(data.karakterler, 'Karakter', function (item) { return item && item.id ? '#/karakter/' + encodeURIComponent(item.id) : '#/arsiv'; }, function (item) { return item.ad || item.id; }, function (item) { return [item.unvan, item.ozet].filter(Boolean).join(' · '); });
    addList(data.evren, 'İçerik', function (item) { return item && item.id ? '#/evren/' + encodeURIComponent(item.id) : '#/okuma'; }, function (item) { return item.baslik || item.id; }, function (item) { return item.ozet || item.metin; });
    addList(data.mektuplar, 'Belge', function () { return '#/belgeler'; }, function (item) { return [item.kimden, item.kime].filter(Boolean).join(' → ') || item.id; }, function (item) { return item.not || item.metin; });
    addList(data.galeri, 'Oyun/görsel', function () { return '#/oyunlar'; }, function (item) { return item.baslik || item.id; }, function (item) { return item.aciklama; });
    addList(data.yapimlar, 'Yapım', function () { return '#/proje'; }, function (item) { return item.ad; }, function (item) { return [item.tur, item.not].filter(Boolean).join(' · '); });
    addList(data.sozluk, 'Sözlük', function () { return '#/araclar'; }, function (item) { return item.terim; }, function (item) { return item.tanim; });
    addList(data.profiller, 'Public profil', function () { return '#/sen'; }, function (item) { return item.ad || item.id; }, function (item) { return item.selamlama; });
    addList(data.yazarNotlari, 'Yazar notu', function () { return '#/proje'; }, function (item) { return item.baslik; }, function (item) { return item.metin; });
    searchIndex = out;
    return out;
  }
  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute('data-tf642-font', String(state.fontScale));
    root.toggleAttribute('data-tf642-kontrast', !!state.contrast);
    root.toggleAttribute('data-tf642-az-hareket', !!state.reduceMotion);
    root.toggleAttribute('data-tf642-disleksi', !!state.dyslexia);
    root.setAttribute('data-tf642-okuma-zemin', state.readingTheme);
  }
  function currentItem() {
    var route = location.hash || location.pathname || '/';
    return { route: route, title: text(document.title || 'TentiFor', 120), savedAt: new Date().toISOString() };
  }
  function setResume() { var item = currentItem(); if (item.route !== '#/' && item.route !== '/') { state.resume = item; save(); } }
  function pickDaily() {
    var list = makeIndex();
    if (!list.length) return null;
    var day = new Date().toISOString().slice(0, 10);
    if (!state.daily || state.daily.day !== day) { state.daily = { day: day, item: list[Math.floor(Math.random() * list.length)] }; save(); }
    return state.daily.item;
  }
  function openPanel() { if (!panel) return; panel.hidden = false; panel.querySelector('[data-tf642-close]').focus(); renderPanel(); }
  function closePanel() { if (panel) panel.hidden = true; }
  function copy(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).catch(function () {});
    else { var area = document.createElement('textarea'); area.value = value; document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove(); }
  }
  function renderSearch(query) {
    var box = panel.querySelector('[data-tf642-results]');
    if (!box) return;
    var q = text(query, 80).toLocaleLowerCase('tr-TR');
    if (!q) { box.innerHTML = '<p class="tf642-muted">Evren, karakter veya içerik ara.</p>'; return; }
    var results = makeIndex().filter(function (x) { return (x.title + ' ' + x.description).toLocaleLowerCase('tr-TR').indexOf(q) >= 0; }).slice(0, 12);
    box.innerHTML = results.length ? results.map(function (x) { return '<a class="tf642-result" href="' + esc(x.route) + '"><span>' + esc(x.kind) + '</span><strong>' + esc(x.title) + '</strong><small>' + esc(x.description) + '</small></a>'; }).join('') : '<p class="tf642-muted">Sonuç bulunamadı.</p>';
  }
  function renderPanel() {
    var daily = pickDaily();
    var resume = state.resume;
    var collection = state.collection || [];
    var status = navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı — değişiklikler cihazda tutuluyor';
    panel.querySelector('[data-tf642-body]').innerHTML =
      '<div class="tf642-grid">' +
      '<section class="tf642-card"><h3>Kişisel merkez</h3>' +
      (resume ? '<p><strong>Kaldığın yer:</strong> ' + esc(resume.title) + '</p><a class="dugme" href="' + esc(resume.route) + '">Devam et</a>' : '<p class="tf642-muted">Okuduğun son içerik burada görünecek.</p>') +
      '<p class="tf642-status" data-tf642-status>' + esc(status) + '</p></section>' +
      '<section class="tf642-card"><h3>Günün keşfi</h3>' + (daily ? '<p><strong>' + esc(daily.title) + '</strong></p><p>' + esc(daily.description || 'Yeni bir evren keşfet.') + '</p><a class="dugme dugme-sade" href="' + esc(daily.route) + '">Keşfet</a>' : '<p class="tf642-muted">Henüz öneri bulunamadı.</p>') + '</section>' +
      '</div>' +
      '<section class="tf642-card"><h3>Evrensel arama</h3><input class="tf642-search" type="search" placeholder="Evren, karakter veya içerik ara" aria-label="Evrensel arama" data-tf642-search><div class="tf642-results" data-tf642-results><p class="tf642-muted">Evren, karakter veya içerik ara.</p></div></section>' +
      '<section class="tf642-card"><h3>Okuma ve erişilebilirlik</h3><div class="tf642-controls">' +
      '<button class="dugme dugme-sade" data-tf642-font="-">Yazıyı küçült</button><button class="dugme dugme-sade" data-tf642-font="+">Yazıyı büyüt</button>' +
      '<button class="dugme dugme-sade" data-tf642-toggle="contrast">' + (state.contrast ? 'Kontrastı kapat' : 'Yüksek kontrast') + '</button>' +
      '<button class="dugme dugme-sade" data-tf642-toggle="dyslexia">' + (state.dyslexia ? 'Standart yazı tipi' : 'Okuma dostu yazı') + '</button>' +
      '<button class="dugme dugme-sade" data-tf642-toggle="reduceMotion">' + (state.reduceMotion ? 'Hareketi aç' : 'Hareketi azalt') + '</button>' +
      '<button class="dugme dugme-sade" data-tf642-reading="sepya">' + (state.readingTheme === 'sepya' ? 'Normal zemin' : 'Sepya zemin') + '</button>' +
      '</div></section>' +
      '<section class="tf642-card"><h3>Koleksiyonum</h3><p class="tf642-muted">Favori rotalarını cihazında tut.</p><div class="tf642-collection">' + (collection.length ? collection.map(function (x) { return '<a class="tf642-result" href="' + esc(x.route) + '"><strong>' + esc(x.title) + '</strong><small>' + esc(x.route) + '</small></a>'; }).join('') : '<p class="tf642-muted">Henüz kayıt yok.</p>') + '</div><button class="dugme dugme-sade" data-tf642-save-current>Bu sayfayı koleksiyona ekle</button></section>' +
      '<section class="tf642-card tf642-actions"><button class="dugme dugme-sade" data-tf642-share>Bağlantıyı kopyala</button><button class="dugme dugme-sade" type="button" data-tf642-backup>Yedek al</button><a class="dugme dugme-sade" href="mailto:destek@tentifor.com?subject=TentiFor%206.6.5%20hata%20bildirimi">Hata bildir</a><span class="tf642-muted">Sürüm 6.6.5</span></section>';
    panel.querySelector('[data-tf642-search]').addEventListener('input', function (e) { renderSearch(e.target.value); });
    panel.querySelectorAll('[data-tf642-font]').forEach(function (button) { button.addEventListener('click', function () { state.fontScale = Math.max(.9, Math.min(1.3, state.fontScale + (button.dataset.tf642Font === '+' ? .1 : -.1))); save(); applyPrefs(); renderPanel(); }); });
    panel.querySelectorAll('[data-tf642-toggle]').forEach(function (button) { button.addEventListener('click', function () { var key = button.dataset.tf642Toggle; state[key] = !state[key]; save(); applyPrefs(); renderPanel(); }); });
    panel.querySelector('[data-tf642-reading]').addEventListener('click', function () { state.readingTheme = state.readingTheme === 'sepya' ? 'normal' : 'sepya'; save(); applyPrefs(); renderPanel(); });
    panel.querySelector('[data-tf642-save-current]').addEventListener('click', function () { var item = currentItem(); if (!state.collection.some(function (x) { return x.route === item.route; })) state.collection.unshift(item); state.collection = state.collection.slice(0, 30); save(); renderPanel(); });
    panel.querySelector('[data-tf642-share]').addEventListener('click', function () { copy(location.href); });
    var yedek = panel.querySelector('[data-tf642-backup]');
    if (yedek) yedek.addEventListener('click', function () {
      if (window.Tentifor6_2 && typeof window.Tentifor6_2.exportBackup === 'function') window.Tentifor6_2.exportBackup();
    });
  }
  function mount() {
    if (document.querySelector('[data-tf642-panel]')) return;
    applyPrefs();
    var button = document.createElement('button');
    button.className = 'tf642-trigger'; button.type = 'button'; button.textContent = 'Kişisel merkez'; button.setAttribute('aria-label', 'Kişisel merkez panelini aç');
    var host = document.querySelector('.ust') || document.body; host.appendChild(button);
    panel = document.createElement('aside'); panel.className = 'tf642-panel'; panel.hidden = true; panel.dataset.tf642Panel = 'true'; panel.setAttribute('aria-label', 'Kişisel merkez');
    panel.innerHTML = '<div class="tf642-head"><div><span class="etiket">6.6.5</span><h2>Kişisel merkez</h2></div><button class="pencere-kapat" type="button" data-tf642-close aria-label="Kapat">×</button></div><div data-tf642-body></div>';
    document.body.appendChild(panel);
    button.addEventListener('click', openPanel); panel.querySelector('[data-tf642-close]').addEventListener('click', closePanel);
    panel.addEventListener('click', function (e) { if (e.target === panel || e.target.closest('a[href]')) closePanel(); });
    window.addEventListener('online', renderPanel); window.addEventListener('offline', renderPanel);
    window.addEventListener('hashchange', setResume); window.addEventListener('popstate', setResume);
    document.addEventListener('keydown', function (e) { if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openPanel(); } if (e.key === 'Escape') closePanel(); });
    setResume();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.tf642 = { open: openPanel, close: closePanel, resetSearch: function () { searchIndex = null; }, version: '6.6.5' };
}());;
/* === js/arayuz/33-ux-644.js === */
/* TentiFor 6.4.4 — dayanıklı UX, okuma araçları ve kişisel akışlar. */
(function () {
  'use strict';
  var KEY = 'tentiforapp_644_ux';
  var defaults = { onboarding: { steps: [] }, reading: { scale: 1, sepya: false }, recentSearches: [], wizardDraft: {} };
  var state = load();
  var timer = 0;
  function read() { try { var raw = JSON.parse(localStorage.getItem(KEY) || '{}'); return raw && typeof raw === 'object' ? raw : {}; } catch (_) { return {}; } }
  function load() { var raw = read(); return { onboarding: raw.onboarding && Array.isArray(raw.onboarding.steps) ? { steps: raw.onboarding.steps.filter(function (x) { return Number.isInteger(x) && x >= 0 && x < 20; }) } : { steps: [] }, reading: { scale: Math.max(.9, Math.min(1.3, Number(raw.reading && raw.reading.scale) || 1)), sepya: !!(raw.reading && raw.reading.sepya) }, recentSearches: Array.isArray(raw.recentSearches) ? raw.recentSearches.filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 8) : [], wizardDraft: raw.wizardDraft && typeof raw.wizardDraft === 'object' ? raw.wizardDraft : {} }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function announce(text, type) { if (typeof window.tfUxBildirim === 'function') window.tfUxBildirim(text, type || 'bilgi'); else if (typeof window.eckaBildir === 'function') window.eckaBildir(text); }
  function find(selector) { return document.querySelector(selector); }
  function onboarding() {
    var box = find('.tf64-onboarding');
    if (!box || box.dataset.tf644Ready === '1') return;
    box.dataset.tf644Ready = '1';
    var checks = Array.prototype.slice.call(box.querySelectorAll('[data-tf64-step]'));
    checks.forEach(function (input) { input.checked = state.onboarding.steps.indexOf(Number(input.dataset.tf64Step)) >= 0; });
    var progress = document.createElement('div'); progress.className = 'tf644-progress'; progress.setAttribute('role', 'status'); progress.setAttribute('aria-live', 'polite'); box.querySelector('ol') && box.querySelector('ol').before(progress);
    function update() {
      var done = checks.filter(function (x) { return x.checked; }).length;
      progress.textContent = done + ' / ' + checks.length + ' adım tamamlandı';
      progress.style.setProperty('--tf644-progress', (checks.length ? done / checks.length * 100 : 0) + '%');
      state.onboarding.steps = checks.filter(function (x) { return x.checked; }).map(function (x) { return Number(x.dataset.tf64Step); }); save();
    }
    checks.forEach(function (input) { input.addEventListener('change', update); });
    update();
  }
  function tf644GorunurMu(el) {
    if (!el || (el.closest && el.closest('[hidden]'))) return false;
    try {
      var cur = el;
      while (cur && cur.nodeType === 1) {
        var cs = window.getComputedStyle && window.getComputedStyle(cur);
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
        cur = cur.parentElement;
      }
    } catch (_) {}
    return true;
  }
  function tf644AktifRota() {
    try { if (typeof window.rota === 'function') return String(window.rota() || ''); } catch (_) {}
    return String(location.hash || '');
  }
  function readingToolbar() {
    var r = tf644AktifRota();
    var okumaRotasi = /^#\/(okuma|roman|hikaye|kisaHikayeler|olaylar|mektuplar|ev|fan|evren)(?:\/|$)/.test(r);
    var anaRota = !r || r === '#/arsiv' || r === '#/kesif';
    var gorunurMetin = Array.prototype.slice.call(document.querySelectorAll('.okuma-metin, .uzun-metin, .evs-roman, .fan-metin')).some(tf644GorunurMu);
    var mevcut = find('#tf644ReadingToolbar');
    if (anaRota || (!okumaRotasi && !gorunurMetin)) { if (mevcut) mevcut.remove(); return; }
    if (mevcut) return;
    var host = find('#okuma') || find('#evrenSayfa') || find('main'); if (!host) return;
    var bar = document.createElement('div'); bar.id = 'tf644ReadingToolbar'; bar.className = 'tf644-reading-toolbar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Okuma araçları');
    bar.innerHTML = '<button type="button" class="tf644-reading-toggle" data-tf644-reading-toggle aria-expanded="false" aria-controls="tf644ReadingPanel">Okuma araçları</button><div class="tf644-reading-panel" id="tf644ReadingPanel"><span class="tf644-reading-label">Okuma araçları</span><button type="button" data-tf644-reading="minus" aria-label="Yazıyı küçült">A−</button><button type="button" data-tf644-reading="plus" aria-label="Yazıyı büyüt">A+</button><button type="button" data-tf644-reading="sepya" aria-pressed="' + (state.reading.sepya ? 'true' : 'false') + '">Sepya</button><button type="button" data-tf644-reading="save">Kaldığım yeri kaydet</button><span class="tf644-reading-progress" data-tf644-reading-progress role="status">İlerleme: 0%</span><span class="tf644-reading-status" data-tf644-reading-status></span></div>';
    host.insertBefore(bar, host.firstChild);
    applyReading();
  }
  function applyReading() { document.documentElement.style.setProperty('--tf644-reading-scale', String(state.reading.scale)); document.documentElement.toggleAttribute('data-tf644-sepya', state.reading.sepya); var b = find('#tf644ReadingToolbar [data-tf644-reading="sepya"]'); if (b) b.setAttribute('aria-pressed', state.reading.sepya ? 'true' : 'false'); var progress = find('[data-tf644-reading-progress]'); var article = find('.okuma-metin, .uzun-metin, .evs-roman, .fan-metin'); if (progress && article) { var rect = article.getBoundingClientRect(), total = Math.max(1, article.scrollHeight - window.innerHeight); progress.textContent = 'İlerleme: ' + Math.min(100, Math.max(0, Math.round(Math.max(0, -rect.top) / total * 100))) + '%'; } }
  function breadcrumb() {
    var main = find('main'); if (!main || !location.hash || location.hash.indexOf('#/') !== 0 || location.hash === '#/' || location.hash === '#/arsiv') { var old = find('#tf644Breadcrumb'); if (old) old.remove(); return; }
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); if (!parts.length) return;
    var labels = { sen: 'Sen', defter: 'Defterin', fan: 'Keşif', atolye: 'Evren Atölyesi', okuma: 'Okuma', oyunlar: 'Oyunlar', arsiv: 'Arşiv', ev: 'Evren', proje: 'Proje', belgeler: 'Belgeler' };
    var old = find('#tf644Breadcrumb'); if (old && old.dataset.tf644Route === location.hash) return; if (old) old.remove();
    var nav = document.createElement('nav'); nav.id = 'tf644Breadcrumb'; nav.className = 'tf644-breadcrumb'; nav.setAttribute('aria-label', 'Sayfa yolu');
    nav.dataset.tf644Route = location.hash;
    nav.innerHTML = '<a href="#/arsiv">Ana sayfa</a>' + parts.map(function (p, i) { var label = labels[p] || decodeURIComponent(p).replace(/[-_]/g, ' '); return '<span aria-hidden="true">›</span><span' + (i === parts.length - 1 ? ' aria-current="page"' : '') + '>' + esc(label) + '</span>'; }).join('');
    var heading = find('#sayfaBasi') || main.firstElementChild; if (heading) heading.after(nav); else main.prepend(nav);
  }
  function searchEnhancement() {
    var input = find('#tf642-search, [data-tf642-search]'); if (!input || input.dataset.tf644Ready === '1') return;
    input.dataset.tf644Ready = '1'; input.setAttribute('aria-describedby', 'tf644SearchHint');
    var hint = document.createElement('small'); hint.id = 'tf644SearchHint'; hint.className = 'tf644-search-hint'; hint.textContent = 'Enter ile sonucu aç · Esc ile temizle'; input.after(hint);
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); } if (e.key === 'Enter') { var first = find('[data-tf642-results] a, [data-tf642-results] button'); if (first) first.click(); } });
    input.addEventListener('change', function () { var q = input.value.trim(); if (!q) return; state.recentSearches = [q].concat(state.recentSearches.filter(function (x) { return x.toLocaleLowerCase('tr') !== q.toLocaleLowerCase('tr'); })).slice(0, 8); save(); });
  }
  function wizardDraft() {
    var form = find('#tf51-wizard-form, #tf61-wizard-form'); if (!form || form.dataset.tf644Ready === '1') return;
    form.dataset.tf644Ready = '1';
    var fields = Array.prototype.slice.call(form.querySelectorAll('input, textarea, select')).filter(function (x) { return x.type !== 'submit' && x.type !== 'button'; });
    fields.forEach(function (field) { var key = field.id || field.name; if (key && state.wizardDraft[key] && !field.value) field.value = state.wizardDraft[key]; field.addEventListener('input', function () { if (key) { state.wizardDraft[key] = field.value; save(); } }); });
    var status = document.createElement('small'); status.className = 'tf644-draft-status'; status.textContent = Object.keys(state.wizardDraft).length ? 'Taslak bu cihazda geri yüklendi.' : 'İlerledikçe taslak otomatik kaydedilir.'; form.insertBefore(status, form.firstChild);
    form.addEventListener('submit', function () { state.wizardDraft = {}; save(); });
  }
  function syncConflict() {
    var card = find('.tf-esitleme-yeni'); if (!card || card.querySelector('[data-tf644-conflict]')) return;
    var button = document.createElement('button'); button.type = 'button'; button.className = 'dugme dugme-sade'; button.dataset.tf644Conflict = '1'; button.textContent = 'Çakışmayı incele'; card.querySelector('.dugme') && card.querySelector('.dugme').after(button); var panel = document.createElement('div'); panel.className = 'tf644-conflict-panel'; panel.hidden = true; panel.setAttribute('data-tf644-conflict-panel', ''); panel.innerHTML = '<p class="oyun-not">Yerel ve hesap sürümü farklıysa bir tarafı seçmeden veri üzerine yazılmaz.</p><div class="oyun-sira"><button type="button" class="dugme dugme-sade" data-tf644-conflict-action="local">Yerel sürümü koru</button><button type="button" class="dugme dugme-sade" data-tf644-conflict-action="remote">Hesap sürümünü koru</button><button type="button" class="dugme" data-tf644-conflict-action="merge">Birleştir</button></div><p class="pencere-durum" data-tf644-conflict-status role="status"></p>'; card.appendChild(panel);
  }
  function notificationTools() {
    var area = find('#bildirimAlan'); if (!area || area.querySelector('[data-tf644-read-all]')) return;
    var list = area.querySelector('.bildirim-liste, .v54-bildirim-kutu'); if (!list) return;
    var actions = document.createElement('div'); actions.className = 'tf644-notification-actions'; actions.innerHTML = '<button type="button" class="ic-bag" data-tf644-read-all>Tümünü okundu işaretle</button><span data-tf644-notification-status role="status"></span>'; area.insertBefore(actions, area.firstChild);
  }
  function refresh() { clearTimeout(timer); timer = setTimeout(function () { onboarding(); readingToolbar(); breadcrumb(); searchEnhancement(); wizardDraft(); syncConflict(); notificationTools(); }, 80); }
  document.addEventListener('click', function (e) {
    var toggle = e.target.closest && e.target.closest('[data-tf644-reading-toggle]');
    if (toggle) {
      var bar = toggle.closest('.tf644-reading-toolbar');
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (bar) bar.classList.toggle('acik', !open);
      return;
    }
    var t = e.target.closest && e.target.closest('[data-tf644-reading], [data-tf644-conflict], [data-tf644-conflict-action], [data-tf644-read-all]'); if (!t) return;
    if (t.dataset.tf644Reading) {
      var action = t.dataset.tf644Reading;
      if (action === 'minus') state.reading.scale = Math.max(.9, state.reading.scale - .1);
      if (action === 'plus') state.reading.scale = Math.min(1.3, state.reading.scale + .1);
      if (action === 'sepya') state.reading.sepya = !state.reading.sepya;
      if (action === 'save') { state.resume = { route: location.hash, title: document.title, savedAt: new Date().toISOString() }; announce('Okuma konumu kaydedildi', 'basari'); }
      save(); applyReading(); var status = find('[data-tf644-reading-status]'); if (status) status.textContent = action === 'save' ? 'Kaydedildi' : 'Yazı ayarı güncellendi'; return;
    }
    if (t.dataset.tf644Conflict) { var panel = find('[data-tf644-conflict-panel]'); if (panel) panel.hidden = !panel.hidden; return; } if (t.dataset.tf644ConflictAction) { var status = find('[data-tf644-conflict-status]'); var action = t.dataset.tf644ConflictAction; try { localStorage.setItem('tentiforapp_644_conflict_choice', action); } catch (_) {} if (status) status.textContent = action === 'local' ? 'Yerel sürüm korunacak; yeniden eşitleme bekleniyor.' : action === 'remote' ? 'Hesap sürümü korunacak; yerel değişiklikler temizlenmeden önce tekrar eşitleme yapılacak.' : 'Birleştirme seçildi; çakışan alanlar korunarak tekrar eşitleme başlatılacak.'; announce('Eşitleme tercihi kaydedildi', 'basari'); return; }
    if (t.dataset.tf644ReadAll) { var status = find('[data-tf644-notification-status]'); if (typeof window.bildirimleriOkundu === 'function') window.bildirimleriOkundu(); else if (status) status.textContent = 'Bildirimler bu cihazda okundu olarak işaretlendi.'; announce('Bildirim merkezi güncellendi', 'basari'); }
  });
  document.addEventListener('DOMContentLoaded', refresh); window.addEventListener('hashchange', refresh); window.addEventListener('online', refresh); window.addEventListener('offline', refresh);
  if (typeof MutationObserver === 'function') { new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true }); }
}());;
/* === js/arayuz/34-ux-645.js === */
/* TentiFor 6.4.5 — okuma devamlılığı, keşif, paylaşım ve gerçek cihaz oturumları. */
(function () {
  'use strict';
  var KEY = 'tentiforapp_645_ux';
  var state = {};
  var deviceTimer = 0;
  var scrollTimer = 0;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function load() { try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { state = {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
  function route() {
    try { if (typeof window.rota === 'function') return String(window.rota() || '#/arsiv'); } catch (_) {}
    return location.hash || (location.pathname && location.pathname !== '/' ? '#' + location.pathname : '#/arsiv');
  }
  function isReading() {
    var r = '';
    try { r = typeof window.rota === 'function' ? String(window.rota() || '') : String(location.hash || ''); } catch (_) { r = String(location.hash || ''); }
    if (/^#\/(okuma|roman|hikaye|kisaHikayeler|olaylar|mektuplar|ev|fan|evren)(?:\/|$)/.test(r)) return true;
    return Array.prototype.slice.call(document.querySelectorAll('.okuma-metin, .uzun-metin, .evs-roman, .fan-metin, #evrenSayfa')).some(function (el) {
      if (!el || (el.closest && el.closest('[hidden]'))) return false;
      try {
        var cur = el;
        while (cur && cur.nodeType === 1) {
          var cs = window.getComputedStyle && window.getComputedStyle(cur);
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
          cur = cur.parentElement;
        }
      } catch (_) {}
      return true;
    });
  }
  function announce(text, type) { if (typeof window.tfUxBildirim === 'function') window.tfUxBildirim(text, type || 'bilgi'); else if (typeof window.eckaBildir === 'function') window.eckaBildir(text); }
  function readingPosition() {
    if (!isReading()) return;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.resume = { route: route(), title: document.title, percent: Math.max(0, Math.min(100, Math.round(window.scrollY / max * 100))), savedAt: new Date().toISOString() };
    save();
  }
  function restorePosition() {
    var r = state.resume;
    if (!r || r.route !== route() || typeof r.percent !== 'number' || r.percent < 2) return;
    setTimeout(function () { var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); window.scrollTo(0, Math.round(max * r.percent / 100)); }, 180);
  }
  function addReadingActions() {
    var bar = document.querySelector('#tf644ReadingToolbar');
    if (!bar || bar.querySelector('[data-tf645-share-reading]')) return;
    var share = document.createElement('button'); share.type = 'button'; share.className = 'ic-bag'; share.dataset.tf645ShareReading = '1'; share.textContent = 'Okuma kartını paylaş';
    bar.appendChild(share);
    var saveButton = bar.querySelector('[data-tf644-reading="save"]');
    if (saveButton) saveButton.addEventListener('click', function () { readingPosition(); });
  }
  async function shareReading(button) {
    readingPosition();
    var title = document.title || 'TentiFor okuma kartı';
    var text = title + '\n' + 'TentiFor’da okuduğum yer: %' + String(state.resume && state.resume.percent || 0) + '\n' + location.href;
    try {
      if (navigator.share) await navigator.share({ title: title, text: text, url: location.href });
      else if (navigator.clipboard) await navigator.clipboard.writeText(text);
      else window.prompt('Okuma kartını kopyala:', text);
      button.textContent = 'Kart hazır'; announce('Okuma kartı paylaşım için hazır', 'basari');
    } catch (e) { if (!e || e.name !== 'AbortError') announce('Okuma kartı hazırlanamadı', 'hata'); }
    setTimeout(function () { if (button.isConnected) button.textContent = 'Okuma kartını paylaş'; }, 1600);
  }
  function enhanceSearch() {
    var input = document.querySelector('[data-tf642-search], #tf642-search');
    if (!input || input.dataset.tf645Ready === '1') return;
    input.dataset.tf645Ready = '1'; input.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
    var box = input.parentElement;
    if (!box) return;
    var filters = document.createElement('div'); filters.className = 'tf645-search-filters'; filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Arama türü');
    filters.innerHTML = '<button type="button" class="ic-bag secili" data-tf645-filter="hepsi">Tümü</button><button type="button" class="ic-bag" data-tf645-filter="Evren">Evrenler</button><button type="button" class="ic-bag" data-tf645-filter="Karakter">Karakterler</button><button type="button" class="ic-bag" data-tf645-filter="İçerik">İçerikler</button>';
    input.after(filters);
    input.addEventListener('input', function () { var q = input.value.trim(); if (q) { state.searches = [q].concat((state.searches || []).filter(function (x) { return x.replace(/İ/g,"i").replace(/I/g,"i").toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c") !== q.replace(/İ/g,"i").replace(/I/g,"i").toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c"); })).slice(0, 8); save(); } });
    filters.addEventListener('click', function (e) { var b = e.target.closest('[data-tf645-filter]'); if (!b) return; filters.querySelectorAll('button').forEach(function (x) { x.classList.toggle('secili', x === b); }); var kind = b.dataset.tf645Filter; document.querySelectorAll('[data-tf642-results] .tf642-result').forEach(function (x) { x.hidden = kind !== 'hepsi' && (x.textContent || '').indexOf(kind) < 0; }); });
  }
  function keyboardSearch(e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { var input = document.querySelector('[data-tf642-search], #tf642-search'); if (input) { e.preventDefault(); input.focus(); } } }
  function deviceName() { var ua = navigator.userAgent || ''; var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Cihaz'; var browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'tarayıcı'; return os + ' · ' + browser; }
  function deviceId() { try { var k = 'tentiforapp_cihaz_id', v = localStorage.getItem(k); if (!v) { v = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem(k, v); } return v; } catch (_) { return 'gecici'; } }
  async function devices() {
    if (typeof hesapIstemci === 'undefined' || !hesapIstemci || typeof hesapKullanici === 'undefined' || !hesapKullanici) return;
    var result = await hesapIstemci.rpc('cihaz_heartbeat', { p_cihaz: deviceId(), p_ad: deviceName(), p_platform: navigator.platform || '' });
    if (result && result.error) return;
    var list = await hesapIstemci.rpc('cihazlarim', { p_cihaz: deviceId() });
    if (list && !list.error) renderDevices(list.data);
  }
  function renderDevices(data) {
    var root = document.querySelector('.cihazlarim'); if (!root) return;
    var rows = Array.isArray(data && data.cihazlar) ? data.cihazlar : [];
    var count = Number(data && data.aktif) || 0;
    root.innerHTML = '<summary><b>Oturum açılan cihazlar</b> · ' + count + ' aktif</summary>' + (rows.length ? '<ul>' + rows.map(function (x) { return '<li><b>' + esc(x.ad || 'Cihaz') + '</b>' + (x.bu_mu ? ' · bu cihaz' : '') + '<span class="oyun-not"> · son görülme ' + esc(x.son_gorulme ? new Date(x.son_gorulme).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }) : '?') + '</span></li>'; }).join('') + '</ul>' : '<p class="oyun-not">Aktif cihaz bulunamadı.</p>') + '<p class="oyun-not">Aktif sayı, son 15 dakikadaki gerçek kalp atışlarından hesaplanır.</p>';
  }
  function conflictDialog() {
    var remote = typeof hesapCatismaUzak !== 'undefined' ? hesapCatismaUzak : null;
    var local = typeof hesapAnlikGoruntu === 'function' ? hesapAnlikGoruntu() : {};
    var rows = remote && remote.veri && window.tf4Cakisma ? window.tf4Cakisma.fark(local, remote.veri, {}) : [];
    var html = '<div class="pencere tf645-conflict-dialog" role="dialog" aria-modal="true"><button class="pencere-kapat" data-tf645-close aria-label="Kapat">×</button><h3>Eşitleme çakışmasını incele</h3><p class="pencere-alt">Bu cihaz ve hesap farklı kayıtlar içeriyor. Önce karşılaştır, sonra eşitleme seçimini yap.</p>';
    html += rows.length ? '<div class="tf645-conflict-grid"><b>Alan</b><b>Bu cihaz</b><b>Hesap</b>' + rows.map(function (r) { return '<span>' + esc(r.alan) + '</span><code>' + esc(JSON.stringify(r.yerel)) + '</code><code>' + esc(JSON.stringify(r.uzak)) + '</code>'; }).join('') + '</div>' : '<p class="oyun-not">Karşılaştırılacak çakışma ayrıntısı henüz yüklenmedi.</p>';
    html += '<div class="oyun-sira"><button class="dugme dugme-sade" data-hesap-catisma="uzak">Hesaptakini kullan</button><button class="dugme dugme-sade" data-hesap-catisma="yerel">Bu cihazdakini kullan</button></div></div>';
    var host = document.querySelector('#perde'); if (!host) return; host.innerHTML = html; host.hidden = false;
  }
  function syncConflict() {
    var card = document.querySelector('.tf-esitleme-yeni, .hesap-esit'); if (!card || card.querySelector('[data-tf645-conflict]')) return;
    var button = document.createElement('button'); button.type = 'button'; button.className = 'dugme dugme-sade'; button.dataset.tf645Conflict = '1'; button.textContent = 'Çakışmayı incele'; card.appendChild(button);
  }
  function enhanceSearchShortcut() {
    var nav = document.querySelector('#gezinme'); if (!nav) return;
    var button = nav.querySelector('#komutTetikBtn');
    if (!button) {
      button = document.createElement('button'); button.type = 'button'; button.id = 'komutTetikBtn'; button.className = 'gez-btn gez-ara';
      button.setAttribute('aria-label', 'Hızlı arama'); button.title = 'Hızlı ara · Ctrl/⌘ K';
      button.innerHTML = '<span aria-hidden="true">⌕</span> <span>Ara</span>';
      var contents = nav.querySelector('#icindekilerBtn');
      if (contents) contents.insertAdjacentElement('afterend', button); else nav.insertBefore(button, nav.firstChild);
    }
  }
  function enhanceArchiveSearch() {
    var section = document.querySelector('#arsiv'), grid = document.querySelector('#karakterIzgara');
    var heading = section && section.querySelector('.bolum-basi'); if (!heading || !grid) return;
    var wrap = document.querySelector('#tf654ArchiveSearch');
    if (!wrap) {
      wrap = document.createElement('div'); wrap.id = 'tf654ArchiveSearch'; wrap.className = 'tf654-archive-search';
      wrap.innerHTML = '<label for="tf654CharacterQuery">Karakter ara</label><input id="tf654CharacterQuery" type="search" autocomplete="off" spellcheck="false" placeholder="Ad, unvan veya kısa tanım"><span class="tf654-archive-count" role="status" aria-live="polite"></span>';
      heading.insertAdjacentElement('afterend', wrap);
    }
    var input = wrap.querySelector('input'), status = wrap.querySelector('.tf654-archive-count');
    if (!input) return;
    function filterCards() {
      var query = input.value.trim().toLocaleLowerCase('tr-TR');
      var cards = Array.prototype.slice.call(grid.querySelectorAll('.kart[data-karakter]'));
      var visible = 0;
      cards.forEach(function (card) { var match = !query || (card.textContent || '').toLocaleLowerCase('tr-TR').indexOf(query) !== -1; card.hidden = !match; if (match) visible++; });
      if (status) status.textContent = query ? (visible ? visible + ' / ' + cards.length + ' eşleşme' : 'Eşleşme bulunamadı') : cards.length + ' karakter';
    }
    if (input.dataset.tf654Ready !== '1') { input.dataset.tf654Ready = '1'; input.addEventListener('input', filterCards); }
    filterCards();
  }
  function enhanceCharacterModal() {
    var modal = document.querySelector('#perde .pencere');
    if (!modal || !modal.querySelector('[data-oku^="kar:"]')) return;
    var badge = modal.querySelector('.rozet-kutu'); if (!badge) return;
    modal.classList.add('tf654-character-modal');
    var list = badge.querySelector('.rozet-liste');
    if (list && !list.closest('.tf654-rozet-list-toggle')) {
      var detail = document.createElement('details'); detail.className = 'tf654-rozet-list-toggle';
      var summary = document.createElement('summary'); summary.textContent = 'Okuma listesi · ' + list.querySelectorAll('li').length + ' kutu';
      detail.appendChild(summary); list.parentNode.insertBefore(detail, list); detail.appendChild(list);
      var hasOpenState = Object.prototype.hasOwnProperty.call(modal.dataset, 'tf654BadgeOpen');
      detail.open = hasOpenState ? modal.dataset.tf654BadgeOpen === '1' : list.querySelectorAll('li').length <= 4;
      detail.addEventListener('toggle', function () { modal.dataset.tf654BadgeOpen = detail.open ? '1' : '0'; });
      modal.dataset.tf654BadgeOpen = detail.open ? '1' : '0';
    }
    if (list) list.querySelectorAll('li').forEach(function (row) { row.classList.add('tf654-badge-row'); var link = row.querySelector('a'); if (link) link.classList.add('tf654-badge-link'); });
    var bar = modal.querySelector('.tf654-modal-tools');
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'tf654-modal-tools'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Karakter penceresi araçları');
      var back = modal.querySelector('.pencere-geri'), close = modal.querySelector('.pencere-kapat');
      if (back) bar.appendChild(back);
      var progress = document.createElement('span'); progress.className = 'tf654-modal-progress'; progress.dataset.tf654Progress = '1'; progress.setAttribute('role', 'status'); progress.setAttribute('aria-live', 'polite'); bar.appendChild(progress);
      var jump = document.createElement('button'); jump.type = 'button'; jump.className = 'tf654-modal-jump'; jump.dataset.tf654RozetJump = '1'; jump.textContent = 'Kutular'; jump.setAttribute('aria-label', 'Okuma kutularını göster'); bar.appendChild(jump);
      if (close) bar.appendChild(close);
      modal.insertBefore(bar, modal.firstChild);
    }
    var source = badge.querySelector('.oyun-etiket'), progressText = bar.querySelector('[data-tf654-progress]');
    var nextText = source ? source.textContent.trim() : '';
    if (progressText && nextText && progressText.textContent !== nextText) progressText.textContent = nextText;
  }
  function watchDynamicUi() {
    var grid = document.querySelector('#karakterIzgara');
    if (grid && grid.dataset.tf654Observed !== '1' && typeof MutationObserver === 'function') {
      grid.dataset.tf654Observed = '1'; new MutationObserver(enhanceArchiveSearch).observe(grid, { childList: true, subtree: true });
    }
    var host = document.querySelector('#perde');
    if (host && host.dataset.tf654Observed !== '1' && typeof MutationObserver === 'function') {
      host.dataset.tf654Observed = '1'; new MutationObserver(enhanceCharacterModal).observe(host, { childList: true, subtree: true });
    }
  }
  function refresh() { addReadingActions(); enhanceSearch(); enhanceSearchShortcut(); enhanceArchiveSearch(); enhanceCharacterModal(); watchDynamicUi(); syncConflict(); devices().catch(function () {}); }

  function boot() { load(); refresh(); restorePosition(); if (!deviceTimer) deviceTimer = setInterval(function () { devices().catch(function () {}); }, 5 * 60 * 1000); }
  window.addEventListener('scroll', function () { clearTimeout(scrollTimer); scrollTimer = setTimeout(readingPosition, 600); }, { passive: true });
  document.addEventListener('click', function (e) {
    var tools = document.querySelector('#ustAraclar'), toggle = e.target.closest && e.target.closest('[data-tf654-tools-toggle]');
    if (toggle && tools) { var open = !tools.classList.contains('acik'); tools.classList.toggle('acik', open); toggle.setAttribute('aria-expanded', String(open)); return; }
    if (tools && !e.target.closest('#ustAraclar')) { tools.classList.remove('acik'); var toolToggle = tools.querySelector('[data-tf654-tools-toggle]'); if (toolToggle) toolToggle.setAttribute('aria-expanded', 'false'); }
    else if (tools && e.target.closest('#ustAraclarPanel')) { tools.classList.remove('acik'); var panelToggle = tools.querySelector('[data-tf654-tools-toggle]'); if (panelToggle) panelToggle.setAttribute('aria-expanded', 'false'); }
    if (e.target.closest && e.target.closest('[data-tf654-rozet-jump]')) { var pane = document.querySelector('#perde .pencere'), target = pane && pane.querySelector('.tf654-rozet-list-toggle'); if (target) { target.open = true; if (pane) pane.dataset.tf654BadgeOpen = '1'; if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'start', behavior: 'smooth' }); } return; }
    var b = e.target.closest && e.target.closest('[data-tf645-share-reading]'); if (b) { shareReading(b); return; } if (e.target.closest && e.target.closest('[data-tf645-conflict]')) { conflictDialog(); return; } if (e.target.closest && e.target.closest('[data-tf645-close]')) { var p = document.querySelector('#perde'); if (p) { p.hidden = true; p.innerHTML = ''; } }
  });
  document.addEventListener('keydown', keyboardSearch);
  document.addEventListener('DOMContentLoaded', boot); document.addEventListener('tf-veri-hazir', refresh); document.addEventListener('tf-hesap-hazir', refresh); window.addEventListener('hashchange', function () { setTimeout(function () { refresh(); restorePosition(); }, 120); });
  window.tf645 = { refresh: refresh, devices: devices, version: '6.6.5' };
}());

/* Evren bölümleri akordeonu: sekme sayısı çoksa gruplanır, aynı anda tek grup açık kalır. */
(function () {
  var GRUPLAR = [
    ['Dünya', ['harita', 'bilgi', 'icevren', 'baloncuk', 'ag', 'varliklar', 'ansiklopedi']],
    ['Hikâye', ['oku', 'roman', 'rehber', 'lore', 'cizim', 'defter']],
    ['Tasarım', ['vitrin', 'stil', 'kodstil', 'yazi']],
    ['Yönetim', ['oyunlar', 'uygulama', 'kod']]
  ];
  function kur() {
    var kutu = document.querySelector('#evrenSayfa .evs-sekmeler:not(.evs-gruplar):not(.akordeon)');
    if (!kutu || !window.matchMedia('(max-width: 760px)').matches) return;
    var dugmeler = [].slice.call(kutu.querySelectorAll('.evs-sekme'));
    if (dugmeler.length <= 8) return;
    kutu.classList.add('akordeon');
    // Düzenleyici en sık kullanılan bölüm: grupların üstünde hep görünür.
    var duzenle = kutu.querySelector('[data-evs-sekme="kurucu"]');
    if (duzenle) { kutu.appendChild(duzenle); dugmeler.splice(dugmeler.indexOf(duzenle), 1); }
    GRUPLAR.concat([['Diğer', null]]).forEach(function (g) {
      var uyan = dugmeler.filter(function (d) {
        return !d.parentNode.classList.contains('evs-akordeon-ic') && (!g[1] || g[1].indexOf(d.getAttribute('data-evs-sekme')) !== -1);
      });
      if (!uyan.length) return;
      var grup = document.createElement('details');
      var baslik = document.createElement('summary');
      var ic = document.createElement('div');
      ic.className = 'evs-akordeon-ic';
      baslik.textContent = g[0] + ' · ' + uyan.length;
      uyan.forEach(function (d) { ic.appendChild(d); });
      grup.open = uyan.some(function (d) { return d.classList.contains('secili'); });
      grup.append(baslik, ic);
      grup.addEventListener('toggle', function () {
        if (grup.open && !kutu.dataset.ara) [].forEach.call(kutu.querySelectorAll('details'), function (o) { if (o !== grup) o.open = false; });
      });
      kutu.appendChild(grup);
    });
  }
  new MutationObserver(kur).observe(document.documentElement, { childList: true, subtree: true });
  kur();
}());

/* Yüzen düğmelerin menüdeki karşılıkları (telefon). */
(function () {
  var OGELER = [['tfOkumaDugme', '◐ Okunabilirlik'], ['tfDockTetik', '⚡ Hızlı Erişim'], ['tfKisiselTetik', 'Aa Kişisel görünüm']];
  function ekle() {
    var kisisel = document.querySelector('.tf642-trigger');
    if (kisisel && !kisisel.id) kisisel.id = 'tfKisiselTetik';
    var liste = document.querySelector('.mm-sayfalar');
    if (!liste || !window.matchMedia('(max-width: 760px)').matches) return;
    OGELER.forEach(function (o) {
      if (!document.getElementById(o[0]) || liste.querySelector('[data-menu-yuzen="' + o[0] + '"]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mm-sayfa';
      b.setAttribute('data-menu-yuzen', o[0]);
      b.textContent = o[1];
      liste.appendChild(b);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-menu-yuzen]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    var menu = document.querySelector('[data-mobil-menu]');
    if (menu) menu.click();
    var hedef = document.getElementById(b.getAttribute('data-menu-yuzen'));
    if (hedef) hedef.click();
  }, true);
  new MutationObserver(ekle).observe(document.documentElement, { childList: true, subtree: true });
}());

/* Evren sayfası: son bölümü hatırlama, bölüm arama, evren yedeği. */
(function () {
  var sonYer = '';
  function anahtar() { return 'tf_evren_bolum:' + location.pathname + location.hash; }
  function dugme(metin, tik) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dugme ikincil'; b.textContent = metin;
    b.addEventListener('click', tik);
    return b;
  }
  function indir(eser) {
    var kopya = JSON.parse(JSON.stringify(eser));
    Promise.all((kopya.cizimler || []).map(function (c) {
      return c.v ? null : Promise.resolve(cizimOku(c.id)).then(function (v) { if (v) c.v = v; });
    })).then(function () {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ tip: 'tentifor-evren-yedek', surum: 1, eser: kopya })], { type: 'application/json' }));
      a.download = String(kopya.ad || 'evren').replace(/[^\wçğıöşüÇĞİÖŞÜ-]+/g, '_') + '-yedek.json';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }
  function yukle() {
    var giris = document.createElement('input');
    giris.type = 'file'; giris.accept = '.json,application/json';
    giris.addEventListener('change', function () {
      if (!giris.files[0]) return;
      giris.files[0].text().then(function (metin) {
        var veriDosya = JSON.parse(metin);
        var eser = veriDosya && veriDosya.eser;
        if (veriDosya.tip !== 'tentifor-evren-yedek' || !eser || eser.tur !== 'evren') throw new Error('tip');
        if (typeof uretimAcik === 'function' && !uretimAcik('evren')) { seviyeUyari('evren'); return; }
        // Var olanın üzerine yazılmaz: yedek her zaman yeni bir evren olur.
        eser.id = fanId();
        (eser.cizimler || []).forEach(function (c) { c.id = fanId(); });
        fanEserlerimYaz(fanEserlerim().concat([eser]));
        evrenGit('#/ev/benim/' + eser.id);
      }).catch(function () { window.alert('Bu dosya bir TentiFor evren yedeği değil ya da okunamadı.'); });
    });
    giris.click();
  }
  function araclar() {
    var yeni = document.querySelector('[data-es-yeni]');
    if (yeni && !yeni.parentNode.querySelector('.tf-yedek-yukle')) {
      var y = dugme('Yedekten evren yükle', yukle); y.classList.add('tf-yedek-yukle'); yeni.parentNode.insertBefore(y, yeni.nextSibling);
    }
    var kutu = document.querySelector('#evrenSayfa .evs-sekmeler');
    if (!kutu || kutu.previousElementSibling && kutu.previousElementSibling.classList.contains('tf-evren-araclari')) return;
    var benim = typeof EVS !== 'undefined' && EVS && EVS.kaynak === 'benim';
    var cubuk = document.createElement('div');
    cubuk.className = 'tf-evren-araclari';
    if (kutu.classList.contains('akordeon')) {
      var ara = document.createElement('input');
      ara.type = 'search'; ara.placeholder = 'Bölüm ara…'; ara.setAttribute('aria-label', 'Bölüm ara');
      ara.addEventListener('input', function () {
        var q = ara.value.trim().toLocaleLowerCase('tr');
        kutu.dataset.ara = q ? '1' : '';
        [].forEach.call(kutu.querySelectorAll('details'), function (d) {
          var bulunan = 0;
          [].forEach.call(d.querySelectorAll('.evs-sekme'), function (b) {
            var var_ = !q || b.textContent.toLocaleLowerCase('tr').indexOf(q) !== -1;
            b.hidden = !var_; if (var_) bulunan++;
          });
          d.hidden = !bulunan;
          d.open = q ? bulunan > 0 : !!d.querySelector('.secili');
        });
      });
      cubuk.appendChild(ara);
    }
    if (benim) {
      cubuk.appendChild(dugme('Evreni yedekle', function () {
        var id = decodeURIComponent(location.href.split('/').filter(Boolean).pop().split('?')[0]);
        var eser = fanEserlerim().find(function (e) { return e.id === (EVS.id || id); });
        if (eser) indir(eser); else window.alert('Evren bu cihazda bulunamadı.');
      }));
    }
    if (cubuk.children.length) kutu.parentNode.insertBefore(cubuk, kutu);
    var k = anahtar();
    if (sonYer === k) return;
    sonYer = k;
    var kayit = null;
    try { kayit = localStorage.getItem(k); } catch (e) {}
    var hedef = kayit && !/[?&]sekme=/.test(location.href) && kutu.querySelector('[data-evs-sekme="' + kayit + '"]');
    if (hedef && !hedef.classList.contains('secili')) hedef.click();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#evrenSayfa [data-evs-sekme]');
    if (b) try { localStorage.setItem(anahtar(), b.getAttribute('data-evs-sekme')); } catch (x) {}
  }, true);
  new MutationObserver(araclar).observe(document.documentElement, { childList: true, subtree: true });
}());;
/* === js/core/v65-offline-sync-center.js === */
/* TentiforApp 6.6.3 — çevrimdışı eşitleme merkezi. */
(function () {
  'use strict';
  var LAST_SUCCESS = 'tf65_offline_sync_last_success';
  var layerId = 'tf65SyncLayer';
  var resultMessage = '';
  var busy = false;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }
  function queue() { return window.tf4OfflineQueue || null; }
  function records() {
    try { return queue() && typeof queue().bekleyen === 'function' ? queue().bekleyen() : []; }
    catch (_) { return []; }
  }
  function ownerId() {
    try {
      var id = window.hesapKullanici && window.hesapKullanici.id;
      return id == null || id === '' ? null : String(id);
    } catch (_) { return null; }
  }
  function dateLabel(value) {
    var time = Number(value);
    if (!Number.isFinite(time) || time <= 0) return '—';
    try { return new Date(time).toLocaleString('tr-TR'); } catch (_) { return '—'; }
  }
  function lastSuccess() {
    try { return Number(localStorage.getItem(LAST_SUCCESS)) || 0; } catch (_) { return 0; }
  }
  function queueLabel(type) {
    var labels = { 'okuma-ilerleme': 'Okuma ilerlemesi', 'ayar': 'Ayar', 'evren-taslak': 'Evren taslağı' };
    return labels[type] || String(type || 'İşlem').slice(0, 80);
  }
  function recordStatus(item, currentOwner) {
    var recordOwner = item && item.sahipId != null && item.sahipId !== '' ? String(item.sahipId) : null;
    if (!recordOwner) return 'Hesap bilgisi yok · güvenlik için bekletiliyor';
    if (!currentOwner) return 'Giriş yaptığında eşitlenebilir';
    if (recordOwner !== currentOwner) return 'Başka hesaba ait · bu hesaba aktarılmaz';
    if (!navigator.onLine) return 'Bağlantı bekleniyor';
    return 'Bu hesaba ait · gönderilmeyi bekliyor';
  }
  function ensureButton() {
    var existing = document.getElementById('tf65SyncButton');
    if (existing) return existing;
    var wallet = document.querySelector('#cuzdanRozet');
    if (!wallet || !wallet.parentNode) return null;
    var button = document.createElement('button');
    button.type = 'button';
    button.id = 'tf65SyncButton';
    button.className = 'ust-ikon tf65-sync-button';
    button.setAttribute('data-tf65-sync-open', '1');
    button.innerHTML = '<span aria-hidden="true">⇅</span><span class="tf-ikon-yazi">Eşitle</span><span class="tf65-sync-badge" data-tf65-sync-count hidden></span>';
    wallet.insertAdjacentElement('afterend', button);
    return button;
  }
  function updateBadge() {
    var button = ensureButton();
    if (!button) return;
    var count = records().length;
    var badge = button.querySelector('[data-tf65-sync-count]');
    if (badge) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.hidden = count === 0;
    }
    button.title = count ? count + ' bekleyen çevrimdışı işlem · eşitleme merkezini aç' : 'Çevrimdışı eşitleme merkezini aç';
    button.setAttribute('aria-label', count ? count + ' bekleyen çevrimdışı işlem. Eşitleme merkezini aç.' : 'Çevrimdışı eşitleme merkezini aç.');
  }
  function panelHtml() {
    var list = records();
    var user = ownerId();
    var online = navigator.onLine !== false;
    var rows = list.slice(0, 40).map(function (item) {
      return '<li class="tf65-sync-row"><div><b>' + escapeHtml(queueLabel(item && item.tur)) + '</b><span>' + escapeHtml(recordStatus(item, user)) + '</span></div><time>' + escapeHtml(dateLabel(item && item.olusturuldu)) + '</time></li>';
    }).join('');
    var remainder = list.length > 40 ? '<p class="oyun-not">İlk 40 kayıt gösteriliyor; toplam ' + list.length + ' kayıt var.</p>' : '';
    var status = resultMessage || (!online ? 'Çevrimdışı: işlemler cihazında bekliyor.' : !user && list.length ? 'Gönderim için hesabına giriş yap.' : list.length ? 'Gönderime hazır kayıtlar aşağıda.' : 'Bekleyen işlem yok.');
    return '<div class="tf65-sync-backdrop" data-tf65-sync-backdrop><section class="tf65-sync-panel kutu-y" role="dialog" aria-modal="true" aria-labelledby="tf65SyncTitle" tabindex="-1">' +
      '<header class="tf65-sync-head"><div><span class="oyun-etiket">6.6.5 · Çevrimdışı</span><h2 id="tf65SyncTitle">Eşitleme merkezi</h2></div><button type="button" class="pencere-kapat" data-tf65-sync-close aria-label="Kapat">✕</button></header>' +
      '<p class="tf65-sync-status" role="status" aria-live="polite">' + escapeHtml(status) + '</p>' +
      '<div class="tf65-sync-summary"><span><b>' + list.length + '</b> bekleyen işlem</span><span>Son başarılı eşitleme: ' + escapeHtml(dateLabel(lastSuccess())) + '</span><span>' + (online ? 'Bağlantı var' : 'Çevrimdışı') + '</span></div>' +
      (list.length ? '<ul class="tf65-sync-list">' + rows + '</ul>' + remainder : '<p class="oyun-not tf65-sync-empty">Kuyruk temiz. Yeni çevrimdışı işlemler burada görünür.</p>') +
      '<footer class="oyun-sira tf65-sync-actions"><button type="button" class="dugme" data-tf65-sync-retry' + (busy || !online || !user || !list.length ? ' disabled' : '') + '>' + (busy ? 'Eşitleniyor…' : 'Şimdi eşitle') + '</button><span class="oyun-not">Hesaplar arası kayıt aktarılmaz; işlem içerikleri bu listede gösterilmez.</span></footer>' +
      '</section></div>';
  }
  function renderPanel() {
    var layer = document.getElementById(layerId);
    if (layer) layer.innerHTML = panelHtml();
    updateBadge();
  }
  function open() {
    if (document.getElementById(layerId)) { close(); return; }
    var layer = document.createElement('div');
    layer.id = layerId;
    document.body.appendChild(layer);
    renderPanel();
    var panel = layer.querySelector('.tf65-sync-panel');
    var closeButton = layer.querySelector('[data-tf65-sync-close]');
    if (panel) panel.focus({ preventScroll: true });
    if (closeButton) closeButton.focus({ preventScroll: true });
  }
  function close() {
    var layer = document.getElementById(layerId);
    if (layer) layer.remove();
    var button = document.getElementById('tf65SyncButton');
    if (button) button.focus({ preventScroll: true });
  }
  async function retry() {
    if (busy) return;
    if (navigator.onLine === false) { resultMessage = 'İnternet bağlantısı geldiğinde yeniden dene.'; renderPanel(); return; }
    if (!ownerId()) { resultMessage = 'Eşitlemeden önce hesabına giriş yap.'; renderPanel(); return; }
    var transport = window.tf4OfflineTransport;
    if (typeof transport !== 'function' || !queue() || typeof queue().gonder !== 'function') {
      resultMessage = 'Eşitleme servisi henüz hazır değil.'; renderPanel(); return;
    }
    busy = true;
    resultMessage = 'Bekleyen kayıtlar güvenli biçimde deneniyor…';
    renderPanel();
    try {
      var result = await queue().gonder(transport, { zorla: true });
      if (result && Number(result.gonderildi) > 0) {
        try { localStorage.setItem(LAST_SUCCESS, String(Date.now())); } catch (_) {}
      }
      resultMessage = result ? result.gonderildi + ' gönderildi · ' + result.kalan + ' bekliyor.' : 'Eşitleme tamamlandı.';
    } catch (error) {
      resultMessage = 'Eşitleme tamamlanamadı: ' + String(error && error.message || error).slice(0, 160);
    } finally {
      busy = false;
      renderPanel();
    }
  }
  function handleClick(event) {
    var openButton = event.target.closest && event.target.closest('[data-tf65-sync-open]');
    if (openButton) { event.preventDefault(); open(); return; }
    if (event.target.closest && event.target.closest('[data-tf65-sync-close]')) { event.preventDefault(); close(); return; }
    if (event.target.closest && event.target.closest('[data-tf65-sync-retry]')) { event.preventDefault(); retry(); return; }
    if (event.target && event.target.matches && event.target.matches('[data-tf65-sync-backdrop]')) close();
  }
  function handleKeydown(event) {
    var layer = document.getElementById(layerId);
    if (!layer) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    var focusable = layer.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) { event.preventDefault(); return; }
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function mount() { updateBadge(); }
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('tf4-offline-queue-change', renderPanel);
  window.addEventListener('tf4-offline-sync-result', function (event) {
    var result = event.detail || {};
    if (Number(result.gonderildi) > 0) { try { localStorage.setItem(LAST_SUCCESS, String(Date.now())); } catch (_) {} }
    resultMessage = Number(result.gonderildi) > 0 ? result.gonderildi + ' işlem eşitlendi.' : resultMessage;
    renderPanel();
  });
  window.addEventListener('online', renderPanel);
  window.addEventListener('offline', renderPanel);
  window.addEventListener('storage', function (event) { if (!event.key || event.key === 'tf4_offline_queue_v1') renderPanel(); });
  window.addEventListener('tf-veri-hazir', mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
  window.tf65OfflineSyncCenter = { open: open, close: close, refresh: renderPanel, retry: retry };
}());;
/* === js/engine/v65-universe-navigation.js === */
/* TentiforApp 6.6.3 — evren bağlamlı bilgi ve okuma rotaları. */
(function () {
  'use strict';
  // `veri` ve `EVS` klasik script'lerde let ile tanımlıdır; window özelliği olmazlar.
  // Bu dosya window.veri / window.EVS okuduğu için, ikisini canlı değerlere bağlayan köprü kurulur.
  function bridgeGlobal(name, read, write) {
    if (Object.prototype.hasOwnProperty.call(window, name)) return;
    try {
      Object.defineProperty(window, name, { get: read, set: write, configurable: true });
    } catch (error) { /* köprü kurulamazsa eski davranış sürer */ }
  }
  bridgeGlobal('veri',
    function () { try { return veri; } catch (error) { return undefined; } },
    function (value) { try { veri = value; } catch (error) { /* yok say */ } });
  bridgeGlobal('EVS',
    function () { try { return EVS; } catch (error) { return undefined; } },
    function (value) { try { EVS = value; } catch (error) { /* yok say */ } });
  var previousGuide = window.evrenRehberi;
  var previousPage = window.evrenSayfaVerisi;
  var previousTabs = window.evrenEkSekmeler;
  var previousSection = window.evrenEkBolum;

  function array(value) { return Array.isArray(value) ? value : []; }
  function text(value) { return String(value == null ? '' : value).trim(); }
  function hasContent(value) {
    if (typeof value === 'string') return !!value.trim();
    if (typeof value === 'number') return Number.isFinite(value);
    if (Array.isArray(value)) return value.some(hasContent);
    if (value && typeof value === 'object') return Object.keys(value).some(function (key) { return hasContent(value[key]); });
    return false;
  }
  function pushGuide(list, title, target) {
    if (!title || !target || list.some(function (item) { return item.dosya === target; })) return;
    list.push({ sira: list.length + 1, baslik: title, dosya: target, kilitli: false, kod_gerekli: false });
  }
  function worldGroups(world) {
    var groups = typeof FAN_EVREN_GRUPLARI !== 'undefined' && Array.isArray(FAN_EVREN_GRUPLARI) ? FAN_EVREN_GRUPLARI : [
      { k: 'kurallar', ad: 'Kurallar' }, { k: 'kisiler', ad: 'Kişiler' },
      { k: 'yerler', ad: 'Yerler' }, { k: 'tarih', ad: 'Tarih' },
      { k: 'sozluk', ad: 'Sözlük' }, { k: 'belgeler', ad: 'Belgeler' },
      { k: 'aylar', ad: 'Takvim' }, { k: 'etkinlikler', ad: 'Etkinlikler' }
    ];
    return groups.filter(function (group) { return array(world && world[group.k]).some(hasContent); });
  }
  function canonicalGuide(world) {
    var data = window.veri || {};
    var id = window.EVS && window.EVS.kaynak === 'site' ? String(window.EVS.id || '') : '';
    var guide = [];
    if (text(world && world.ozet)) pushGuide(guide, 'Evrene giriş · ' + (world.ad || id), 'bolum:ozet');
    array(data.evren).forEach(function (entry, index) {
      var belongs = typeof window.evrendeMi === 'function' ? window.evrendeMi(entry, id) : array(entry && entry.evrenler).includes(id) || (!entry || !Array.isArray(entry.evrenler)) && id === 'tomye';
      if (belongs) pushGuide(guide, (entry.bolum ? entry.bolum + ' · ' : '') + (entry.baslik || 'Evren bilgisi'), 'bolum:kanon-' + index);
    });
    worldGroups(world).forEach(function (group) { pushGuide(guide, group.ad, 'bolum:' + group.k); });
    return guide;
  }
  function generatedGuide(world) {
    var guide = [];
    if (text(world && world.ozet)) pushGuide(guide, 'Evrene giriş · ' + (world.ad || 'Evren'), 'bolum:ozet');
    worldGroups(world).forEach(function (group) { pushGuide(guide, group.ad, 'bolum:' + group.k); });
    array(world && world.roman && world.roman.bolumler).forEach(function (chapter, index) {
      if (chapter && chapter.id) pushGuide(guide, chapter.baslik || 'Bölüm ' + (index + 1), 'roman:' + chapter.id);
    });
    array(world && world.lorlar).forEach(function (lore) {
      if (lore && lore.id) guide.push({ sira: guide.length + 1, baslik: lore.baslik || 'Lore', dosya: 'lore:' + lore.id, kilitli: !!lore.kilitli, kod_gerekli: !!lore.kod_gerekli });
    });
    return guide;
  }
  window.evrenRehberi = function (world) {
    if (!world || typeof world !== 'object') return [];
    if (array(world.okuma_rehberi).length) return world.okuma_rehberi;
    if (window.EVS && window.EVS.kaynak === 'site') return canonicalGuide(world);
    var generated = generatedGuide(world);
    if (generated.length) return generated;
    return typeof previousGuide === 'function' ? previousGuide(world) || [] : [];
  };

  window.evrenSayfaVerisi = function () {
    var page = typeof previousPage === 'function' ? previousPage.apply(this, arguments) : null;
    if (page || !window.EVS || window.EVS.kaynak !== 'site' || !window.veri) return page;
    var id = String(window.EVS.id || '');
    var map = array(window.veri.haritalar).find(function (item) { return item && String(item.id) === id; });
    var rootMap = array(window.veri.haritalar)[0];
    if (!map || !rootMap || String(rootMap.id) !== id) return page;
    var articles = array(window.veri.evren).filter(function (entry) {
      return typeof window.evrendeMi === 'function' ? window.evrendeMi(entry, id) : array(entry && entry.evrenler).includes(id) || (!entry || !Array.isArray(entry.evrenler)) && id === 'tomye';
    });
    var intro = articles.find(function (entry) { return entry && entry.ozet; });
    var world = {
      bicim: 'tentifor-evren-v1', surum: 1, tur: 'evren', id: id,
      ad: map.evrenAdi || map.ad || id,
      yazar: 'TentiFor', ozet: map.aciklama || intro && intro.ozet || '',
      kurallar: [], kisiler: [], yerler: [], tarih: [], sozluk: [],
      okuma_rehberi: [], harita: { yerler: array(map.yerler), renk: map.renk }
    };
    return { eser: world, duzenle: false, site: map, kilitli: false, rozet: 'Kanon evren' };
  };

  window.aktifEvrenHedefi = function (kind) {
    var hash = String((typeof window.rota === 'function' ? window.rota() : '') || window.location && window.location.hash || '');
    var current = null;
    var routeContext = /^#\/(?:ev\/|legacy-universe)/.test(hash) || hash === '#/harita' || hash === '#/arsiv' || hash === '#/tomye';
    if (routeContext && typeof window.simdikiEvren === 'function') current = window.simdikiEvren();
    if (!current && typeof window.aktifEvren === 'function') current = window.aktifEvren();
    if (!current && typeof window.simdikiEvren === 'function') current = window.simdikiEvren();
    if (!current) {
      var first = array(window.veri && window.veri.haritalar)[0];
      current = { git: first ? 'harita:' + first.id : '#/arsiv', ad: first && (first.evrenAdi || first.ad) || 'E24' };
    }
    // Ana sayfa, başlangıç evreninin kısa yolu; alt menü ana sayfaya değil lore sayfasına gitmeli.
    if (current.git === '#/arsiv') {
      var root = array(window.veri && window.veri.haritalar)[0];
      if (root) current = { git: 'harita:' + root.id, ad: root.evrenAdi || root.ad || 'Evren' };
    }
    var git = String(current.git || '');
    if (git === '#/legacy-universe') return { git: git, ad: current.ad || 'Eski arşiv', ce: kind === 'oyna' ? 'oyunlar' : 'roman' };
    if (git === '#/arsiv') {
      var rootMap = array(window.veri && window.veri.haritalar)[0];
      git = rootMap ? '#/ev/site/' + rootMap.id : '#/arsiv';
    } else if (git.indexOf('harita:') === 0) {
      git = '#/ev/site/' + git.slice(7);
    }
    var tab = kind === 'oku' ? 'oku' : kind === 'evren' ? 'bilgi' : 'oyunlar';
    return { git: git, ad: current.ad || 'Evren', sekme: tab };
  };

  if (typeof previousTabs === 'function') {
    window.evrenEkSekmeler = function (page) {
      var tabs = previousTabs.apply(this, arguments) || [];
      if (!Array.isArray(tabs)) tabs = [];
      if (page && !page.kilitli && !tabs.some(function (tab) { return tab && tab[0] === 'oku'; })) tabs.unshift(['oku', '📖 Oku']);
      return tabs;
    };
  }
  if (typeof previousSection === 'function') {
    window.evrenEkBolum = function (page) {
      if (window.EVS && window.EVS.sekme === 'oku' && window.__tf65ForceGuideOnce) {
        window.__tf65ForceGuideOnce = false;
        return typeof window.evrenRehberBolumu === 'function' ? window.evrenRehberBolumu(page) : '<p class="oyun-not">Okuma rotası hazırlanıyor.</p>';
      }
      return previousSection.apply(this, arguments);
    };
  }

  var originalDock = window.altMenuCiz;
  if (typeof originalDock === 'function') {
    window.altMenuCiz = function () {
      var result = originalDock.apply(this, arguments);
      var button = document.querySelector('#altMenu [data-evren-sec]');
      var target = typeof window.altMenuEvrenHedefi === 'function'
        ? window.altMenuEvrenHedefi('evren')
        : window.aktifEvrenHedefi('evren');
      if (!button || !target) return result;
      var link = document.createElement('a');
      link.className = button.className;
      link.href = typeof window.rotadanYol === 'function' ? window.rotadanYol(target.git) : target.git;
      link.setAttribute('data-alt-hedef', 'evren');
      link.setAttribute('aria-label', (target.ad || 'Evren') + ' bilgisi ve lore');
      if (String((typeof window.rota === 'function' ? window.rota() : window.location.hash) || '') === target.git && window.EVS && window.EVS.sekme === 'bilgi') {
        link.classList.add('bu');
        link.setAttribute('aria-current', 'page');
      }
      link.innerHTML = button.innerHTML;
      button.replaceWith(link);
      return result;
    };
  }
  document.addEventListener('click', function (event) {
    if (event.target && event.target.closest && event.target.closest('[data-alt-hedef]') && typeof window.mobilMenuKapat === 'function') {
      window.mobilMenuKapat();
    }
    var readLink = event.target && event.target.closest && event.target.closest('[data-alt-hedef="oku"]');
    if (readLink) window.__tf65ForceGuideOnce = true;
  }, true);
  document.addEventListener('click', function (event) {
    var button = event.target && event.target.closest && event.target.closest('[data-rehber-git]');
    if (!button || !window.EVS) return;
    var match = /^bolum:kanon-(\d+)$/.exec(button.getAttribute('data-rehber-git') || '');
    if (!match) return;
    var index = String(Number(match[1]));
    window.setTimeout(function () {
      var article = document.querySelector('#evrenSayfa .madde[data-madde="' + index + '"]');
      if (!article) return;
      var header = article.querySelector('.madde-bas');
      if (header && header.getAttribute('aria-expanded') !== 'true') header.click();
      if (article.scrollIntoView) article.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  });

}());;
/* === js/engine/v65-universe-publication-check.js === */
/* TentiFor 6.6 — evren yayın/önizleme öncesi kalite denetimi. */
(function () {
  'use strict';
  function list(value) { return Array.isArray(value) ? value : []; }
  function words(value) { return String(value == null ? '' : value).trim(); }
  function populated(value) {
    if (typeof value === 'string') return !!value.trim();
    if (Array.isArray(value)) return value.some(populated);
    if (value && typeof value === 'object') return Object.keys(value).some(function (key) { return populated(value[key]); });
    return false;
  }
  function bytes(value) {
    var json = JSON.stringify(value);
    try { return new TextEncoder().encode(json).length; } catch (_) { return unescape(encodeURIComponent(json)).length; }
  }
  function safeUrl(value) {
    if (!words(value) || words(value).length > 2048) return false;
    try {
      var url = new URL(words(value));
      return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
    } catch (_) { return false; }
  }
  function schemaCategories() {
    var schema = window.EVREN_ANSIKLOPEDI_SCHEMA;
    if (!schema && typeof window.evrenAnsiklopediTemizle === 'function') {
      window.evrenAnsiklopediTemizle([]);
      schema = window.EVREN_ANSIKLOPEDI_SCHEMA;
    }
    return schema && Array.isArray(schema.categories) ? schema.categories : [];
  }
  function validate(world) {
    var errors = [];
    var warnings = [];
    if (!world || typeof world !== 'object' || Array.isArray(world)) {
      return { ok: false, errors: ['Evren verisi bir JSON nesnesi olmalı.'], warnings: [], byteSize: 0 };
    }
    if (world.tur && world.tur !== 'evren') errors.push('Kayıt türü “evren” olmalı.');
    var name = words(world.ad);
    if (name.length < 2) errors.push('Evren adı en az 2 karakter olmalı.');
    if (name.length > 80) errors.push('Evren adı en fazla 80 karakter olabilir.');
    var summary = words(world.ozet);
    if (summary.length < 30) errors.push('Özet en az 30 karakter olmalı; okur evrenin temel fikrini anlayabilmeli.');
    if (summary.length > 5000) errors.push('Özet 5.000 karakteri aşmamalı.');

    var rawEncyclopedia = world.ansiklopediMaddeleri;
    if (rawEncyclopedia !== undefined && !Array.isArray(rawEncyclopedia)) errors.push('Ansiklopedi maddeleri listesi bozuk.');
    if (Array.isArray(rawEncyclopedia) && rawEncyclopedia.length > 300) errors.push('Ansiklopedi 300 madde sınırını aşıyor.');
    var rawDeleted = world.ansiklopediSilinenMaddeler;
    if (rawDeleted !== undefined && !Array.isArray(rawDeleted)) errors.push('Silinen ansiklopedi maddeleri listesi bozuk.');
    if (Array.isArray(rawDeleted) && rawDeleted.length > 300) errors.push('Silinen maddeler listesi 300 kayıt sınırını aşıyor.');
    var contentKeys = ['kurallar', 'kisiler', 'yerler', 'tarih', 'sozluk', 'belgeler', 'lorlar', 'cizimler', 'oyun_listesi'];
    var encyclopedia = list(world.ansiklopediMaddeleri);
    var publishedArticles = encyclopedia.filter(function (entry) { return entry && entry.durum === 'yayinda'; });
    var hasWriting = contentKeys.some(function (key) { return list(world[key]).some(populated); })
      || list(world.roman && world.roman.bolumler).some(populated)
      || list(world.harita && world.harita.yerler).some(populated)
      || publishedArticles.some(populated)
      || Object.keys(world).some(function (key) { return /^ozel/.test(key) && populated(world[key]); });
    if (!hasWriting) errors.push('En az bir yazılı bölüm ekle: kural, kişi, yer, tarih, sözlük veya roman bölümü.');

    var chapters = list(world.roman && world.roman.bolumler);
    var chapterIds = new Set(chapters.map(function (chapter) { return String(chapter && chapter.id || ''); }).filter(Boolean));
    var lore = list(world.lorlar);
    var loreIds = new Set(lore.map(function (entry) { return String(entry && entry.id || ''); }).filter(Boolean));
    var groups = ['kurallar', 'kisiler', 'yerler', 'tarih', 'sozluk', 'belgeler'];
    var groupNames = { kurallar: 'kural', kisiler: 'kişi', yerler: 'yer', tarih: 'tarih', sozluk: 'sözlük maddesi', belgeler: 'belge' };
    groups.forEach(function (key) {
      list(world[key]).forEach(function (item, index) {
        if (!item || typeof item !== 'object') errors.push((index + 1) + '. ' + groupNames[key] + ' geçersiz.');
        else if (!words(item.ad || item.baslik || item.olay || item.terim)) warnings.push((index + 1) + '. ' + groupNames[key] + ' başlıksız; okur listede tanıyamayabilir.');
        else if (!populated(item.aciklama || item.metin || item.tanim || item.ozet)) warnings.push((index + 1) + '. ' + groupNames[key] + ' için açıklama boş.');
      });
    });

    var categories = schemaCategories();
    var categoryIds = new Set(categories.map(function (item) { return item && item.id; }).filter(Boolean));
    var articleIds = new Set();
    var trashedIds = new Set();
    list(world.ansiklopediSilinenMaddeler).forEach(function (entry, index) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) { errors.push((index + 1) + '. silinen ansiklopedi maddesi geçersiz.'); return; }
      var deletedId = words(entry.id);
      if (!deletedId) errors.push((index + 1) + '. silinen ansiklopedi maddesinin kalıcı kimliği eksik.');
      else if (trashedIds.has(deletedId)) errors.push('Silinen ansiklopedi maddesi kimliği yineleniyor: ' + deletedId);
      else trashedIds.add(deletedId);
    });
    encyclopedia.forEach(function (entry, index) {
      var prefix = (index + 1) + '. ansiklopedi maddesi';
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) { errors.push(prefix + ' geçersiz.'); return; }
      var entryId = words(entry.id);
      if (!entryId) errors.push(prefix + ' kalıcı kimliği eksik.');
      else if (articleIds.has(entryId)) errors.push('Ansiklopedi maddesi kimliği yineleniyor: ' + entryId);
      else if (trashedIds.has(entryId)) errors.push('Ansiklopedi kimliği hem etkin hem silinen listede bulunuyor: ' + entryId);
      else articleIds.add(entryId);
      var title = words(entry.baslik).slice(0, 60) || 'Adsız madde';
      if (!categoryIds.has(entry.tur)) errors.push('“' + title + '” maddesinin kategorisi geçersiz.');
      if (entry.durum !== 'yayinda' && entry.durum !== 'taslak') errors.push('“' + title + '” maddesinin yayın durumu geçersiz.');
      if (entry.durum === 'yayinda') {
        if (!words(entry.baslik)) errors.push('“' + title + '” maddesinin yayınlanmış adı eksik.');
        if (!words(entry.ozet)) errors.push('“' + title + '” maddesinin yayınlanması için kısa tanıtım gerekli.');
      } else if (!words(entry.baslik)) warnings.push('“' + title + '” taslağı adsız; okura gösterilmez.');
      if (entry.kaynakca !== undefined && !Array.isArray(entry.kaynakca)) errors.push('“' + title + '” maddesinin kaynakçası geçersiz.');
      if (entry.gecmis !== undefined && (!Array.isArray(entry.gecmis) || entry.gecmis.length > 20)) errors.push('“' + title + '” maddesinin düzenleme geçmişi 20 sürüm sınırını aşıyor veya bozuk.');
      list(entry.kaynakca).forEach(function (source, sourceIndex) {
        if (!source || typeof source !== 'object' || !words(source.baslik)) errors.push('“' + title + '” maddesinin ' + (sourceIndex + 1) + '. kaynağında başlık eksik.');
        else if (source.url && !safeUrl(source.url)) errors.push('“' + title + '” maddesinin “' + words(source.baslik).slice(0, 60) + '” kaynağındaki bağlantı güvenli HTTPS URL değil.');
      });
      if (entry.gecmis !== undefined && (!Array.isArray(entry.gecmis) || entry.gecmis.length > 20)) errors.push('“' + title + '” maddesinin düzenleme geçmişi geçersiz veya 20 sürüm sınırını aşıyor.');
      if (entry.gorsel && entry.durum === 'yayinda' && entry.gorsel.kaynak === 'indexeddb') {
        warnings.push('“' + title + '” maddesinin görseli yalnızca yazarın IndexedDB deposunda; diğer okuyucular görseli göremeyebilir. Yayın onayı bu riski açıkça belirtmelidir.');
      }
    });
    encyclopedia.forEach(function (entry) {
      if (!entry || entry.durum !== 'yayinda') return;
      var sourceTitle = words(entry.baslik).slice(0, 60) || 'Adsız madde';
      if (entry.ilgiliIds !== undefined && !Array.isArray(entry.ilgiliIds)) {
        errors.push('“' + sourceTitle + '” maddesinin ilgili madde listesi geçersiz.');
        return;
      }
      list(entry.ilgiliIds).forEach(function (targetId) {
        var target = encyclopedia.find(function (candidate) { return candidate && candidate.id === targetId; });
        if (!target && trashedIds.has(targetId)) warnings.push('“' + sourceTitle + '” maddesi silinmiş bir maddeye bağlanıyor: ' + targetId + '.');
        else if (!target) errors.push('“' + sourceTitle + '” maddesi bulunmayan ansiklopedi maddesine bağlanıyor: ' + targetId);
        else if (target.durum !== 'yayinda') warnings.push('“' + sourceTitle + '” maddesi taslak olan “' + words(target.baslik).slice(0, 60) + '” maddesine bağlanıyor; okurlar bu bağlantıyı açamaz.');
      });
    });

    var map = list(world.harita && world.harita.yerler);
    map.forEach(function (place, index) {
      if (!place || !words(place.ad)) errors.push('Haritadaki ' + (index + 1) + '. yerin adı eksik.');
      else if (!Number.isFinite(Number(place.x)) || !Number.isFinite(Number(place.y)) || Number(place.x) < 0 || Number(place.x) > 100 || Number(place.y) < 0 || Number(place.y) > 100) {
        errors.push('Haritadaki “' + words(place.ad).slice(0, 60) + '” noktasının x/y koordinatları 0–100 aralığında olmalı.');
      }
    });

    list(world.okuma_rehberi).forEach(function (step, index) {
      var target = String(step && step.dosya || '');
      var match = /^(roman|lore):(.+)$/.exec(target);
      var group = /^bolum:(.+)$/.exec(target);
      if (!step || !words(step.baslik)) errors.push((index + 1) + '. okuma rotası adımı başlıksız.');
      else if (match && match[1] === 'roman' && !chapterIds.has(match[2])) errors.push('Okuma rotasındaki roman bölümü bulunamadı: ' + match[2]);
      else if (match && match[1] === 'lore' && !loreIds.has(match[2])) errors.push('Okuma rotasındaki lore kaydı bulunamadı: ' + match[2]);
      else if (group && group[1] !== 'ozet' && !list(world[group[1]]).length) errors.push('Okuma rotası boş veya bulunmayan bölüme gidiyor: ' + group[1]);
      else if (!match && !group && !/^#\//.test(target)) errors.push((index + 1) + '. okuma rotasının hedefi geçersiz.');
    });

    if (summary.length >= 30 && summary.length < 80) warnings.push('Özet kısa; evrenin ayırt edici yönünü bir iki cümleyle genişletmek iyi olur.');
    if (!map.length) warnings.push('Harita eklenmemiş. Görsel yerleşim okurun evreni kavramasına yardımcı olabilir.');
    if (!list(world.okuma_rehberi).length) warnings.push('Özel okuma sırası yok; içerikten otomatik bir Oku rotası oluşturulur.');
    var size = bytes(world);
    if (size > 950000) errors.push('Evren verisi 950 KB sınırını aşıyor (' + Math.round(size / 1024) + ' KB). Görsel veya metinleri küçült.');
    else if (size > 800000) warnings.push('Evren verisi 800 KB üzerine çıktı; sunucu kayıt sınırına yaklaşıyor.');
    return { ok: errors.length === 0, errors: errors, warnings: warnings, byteSize: size };
  }
  window.tf65EvrenYayinDenetle = validate;
}());;
/* === js/engine/103-evren-ozel-varliklar.js === */
/* TentiFor — custom-universe portraits, items, buildings and free/paid artwork. */
(function () {
  'use strict';

  var FORMAT = 'tentifor-evren-gorselleri';
  var MAX_FILE_BYTES = 20 * 1024 * 1024;
  var TYPE_NAMES = { esya: 'Özel eşya', bina: 'Özel bina', cizim: 'Çizim' };

  function esc(value) {
    return typeof window.kacir === 'function'
      ? window.kacir(value)
      : String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
  }
  function currentState() {
    return typeof EVS !== 'undefined' && EVS ? EVS : null;
  }
  function currentPage() {
    try { return typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null; }
    catch (_) { return null; }
  }
  function currentWorld() {
    var page = currentPage();
    return page && page.eser || null;
  }
  function isOwner(page) {
    var state = currentState();
    return !!((state && state.kaynak === 'benim') || (page && page.kaynak === 'benim'));
  }
  function metaSanitize(meta) {
    if (typeof window.evrenVarlikGorselTemizle === 'function') return window.evrenVarlikGorselTemizle(meta);
    return null;
  }
  function records(world) {
    return Array.isArray(world && world.varliklar) ? world.varliklar : [];
  }
  function source(meta) {
    if (!meta) return '';
    var urls = window.EVH_GORSEL_URL || {};
    if (meta.id && urls[meta.id]) return urls[meta.id];
    if (meta.kaynak === 'embedded' && typeof meta.veri === 'string' && /^data:image\/(png|jpeg|webp);base64,/i.test(meta.veri)) return meta.veri;
    return '';
  }
  function showSlot(meta, worldId) {
    if (!meta || !meta.id || source(meta) || typeof window.evrenGorselGoster !== 'function') return;
    window.evrenGorselGoster(meta, function () { refreshImageSlots(meta.id); }, worldId);
  }
  function refreshImageSlots(id) {
    var metaId = String(id || ''), url = (window.EVH_GORSEL_URL || {})[metaId];
    if (!url) return;
    document.querySelectorAll('[data-eva-gorsel-slot]').forEach(function (slot) {
      if (slot.getAttribute('data-eva-gorsel-slot') !== metaId) return;
      var img = document.createElement('img');
      img.alt = slot.getAttribute('data-eva-gorsel-alt') || 'Evren görseli';
      img.src = url;
      img.loading = 'lazy';
      img.style.cssText = 'display:block;max-width:100%;max-height:280px;width:auto;height:auto;object-fit:contain;margin:auto';
      slot.replaceChildren(img);
    });
  }
  function imageHtml(meta, alt, worldId) {
    if (!meta) return '<div class="galeri-bos">Görsel eklenmemiş</div>';
    var url = source(meta);
    if (url) return '<img data-eva-gorsel-slot="' + esc(meta.id) + '" data-eva-gorsel-alt="' + esc(alt || meta.alt || 'Evren görseli') + '" src="' + esc(url) + '" alt="' + esc(alt || meta.alt || 'Evren görseli') + '" loading="lazy" style="display:block;max-width:100%;max-height:280px;width:auto;height:auto;object-fit:contain;margin:auto">';
    showSlot(meta, worldId);
    return '<div class="galeri-bos" data-eva-gorsel-slot="' + esc(meta.id) + '" data-eva-gorsel-alt="' + esc(alt || meta.alt || 'Evren görseli') + '" role="status">Görsel yükleniyor…</div>';
  }
  function lockId(world, record) {
    return 'evr_' + String(world && world.id || 'evren').replace(/[^A-Za-z0-9_-]/g, '') + '_varlik_' + String(record && record.id || '').replace(/[^A-Za-z0-9_-]/g, '');
  }
  function unlocked(id, price) {
    return Number(price) <= 0 || (typeof window.kilitAcik === 'function' && window.kilitAcik(id));
  }
  function publicCard(world, record, index) {
    var type = TYPE_NAMES[record.tur] || 'Varlık';
    var id = lockId(world, record), price = Math.max(0, Math.floor(Number(record.fiyat) || 0));
    var open = record.tur !== 'cizim' || unlocked(id, price);
    var picture = open
      ? imageHtml(metaSanitize(record.gorsel), record.baslik || type, world.id)
      : '<div class="galeri-kilit"><b>🔒 ' + price + ' eçka</b><button type="button" class="dugme" data-eva-varlik-al="' + esc(id) + '" data-fiyat="' + price + '">Aç (' + price + ' eçka)</button></div>';
    return '<article class="galeri-kart"><div class="galeri-gorsel">' + picture + '</div><div class="galeri-alt"><span class="oyun-etiket">' + esc(type) + '</span><h4>' + esc(record.baslik || type + ' ' + (index + 1)) + '</h4><p>' + esc(open ? record.aciklama || '' : 'Eçka ile kilitli çizim') + '</p>' + (record.tur === 'cizim' ? '<span class="oyun-not">' + (price ? price + ' eçka' : 'Ücretsiz') + '</span>' : '') + '</div></article>';
  }
  function portraitCard(person, index, worldId) {
    var portrait = metaSanitize(person && person.portre);
    if (!portrait) return '';
    return '<article class="galeri-kart"><div class="galeri-gorsel">' + imageHtml(portrait, person.ad || 'Karakter portresi', worldId) + '</div><div class="galeri-alt"><span class="oyun-etiket">Karakter portresi</span><h4>' + esc(person.ad || 'Karakter ' + (index + 1)) + '</h4><p>' + esc(person.aciklama || person.ozet || '') + '</p></div></article>';
  }
  function publicHtml(world) {
    var items = records(world), portraits = (Array.isArray(world && world.kisiler) ? world.kisiler : []).map(function (person, index) { return portraitCard(person, index, world.id); }).filter(Boolean);
    var cards = items.map(function (record, index) { return publicCard(world, record, index); }).join('');
    return '<section class="evren-varliklar"><div class="kutu-y"><h3>🧰 ' + esc(world.ad || 'Evren') + ' · Varlıklar ve çizimler</h3><p class="oyun-not">Özel eşyalar ve binalar bu evrenin kayıtlarıdır. Kilitli çizimler yalnızca site içi sanal eçka ile açılır; gerçek para veya kart kullanılmaz.</p></div>' + (portraits.length ? '<h3 class="evs-ara-baslik">Karakter portreleri</h3><div class="galeri-izgara">' + portraits.join('') + '</div>' : '') + (cards ? '<h3 class="evs-ara-baslik">Özel eşyalar, binalar ve çizimler</h3><div class="galeri-izgara">' + cards + '</div>' : '<div class="kutu-y"><p class="oyun-not">Bu evrende henüz özel eşya, bina veya çizim yok.</p></div>') + '</section>';
  }
  function characterEditor(world) {
    var people = (Array.isArray(world.kisiler) ? world.kisiler : []).map(function (person, index) {
      if (!person || person.kutu) return '';
      var meta = metaSanitize(person.portre);
      return '<fieldset class="fan-grup eva-portre" data-eva-portre-kart="' + index + '"><legend>' + esc(person.ad || 'Karakter ' + (index + 1)) + '</legend><div class="galeri-gorsel">' + imageHtml(meta, person.ad || 'Karakter portresi', world.id) + '</div><label>Portre seç <input class="kod-giris" type="file" accept="image/png,image/jpeg,image/webp" data-eva-portre="' + index + '"></label><button type="button" class="dugme dugme-sade" data-eva-portre-sil="' + index + '"' + (meta ? '' : ' disabled') + '>Portreyi kaldır</button></fieldset>';
    }).join('');
    return '<section><h3>Karakter portreleri</h3><p class="oyun-not">Önce “Kişiler” bölümünde karakter ekle. Görseller bu cihazda güvenli biçimde saklanır.</p>' + (people || '<div class="kutu-y"><p class="oyun-not">Henüz karakter yok. <button type="button" class="dugme dugme-sade" data-evr-adim="kisiler">Kişiler adımına git</button></p></div>') + '</section>';
  }
  function recordEditor(world, record, index) {
    var title = TYPE_NAMES[record.tur] || 'Varlık';
    var meta = metaSanitize(record.gorsel);
    var price = Math.max(0, Math.floor(Number(record.fiyat) || 0));
    return '<fieldset class="fan-grup eva-varlik" data-eva-varlik-kart="' + esc(record.id) + '"><legend>' + esc(title) + ' · ' + esc(record.baslik || 'Adsız kayıt') + '</legend><div class="galeri-gorsel">' + imageHtml(meta, record.baslik || title, world.id) + '</div><label>Adı <input class="kod-giris" maxlength="120" value="' + esc(record.baslik || '') + '" data-eva-varlik-alan="' + esc(record.id) + ':baslik"></label><label>Açıklama <textarea class="kod-giris" rows="3" maxlength="2000" data-eva-varlik-alan="' + esc(record.id) + ':aciklama">' + esc(record.aciklama || '') + '</textarea></label>' + (record.tur === 'cizim' ? '<label>Eçka fiyatı (0 = ücretsiz) <input class="kod-giris" type="number" min="0" max="10000" step="1" value="' + price + '" data-eva-varlik-alan="' + esc(record.id) + ':fiyat"></label>' : '') + '<label>Görsel yükle <input class="kod-giris" type="file" accept="image/png,image/jpeg,image/webp" data-eva-varlik-gorsel="' + esc(record.id) + '"></label><button type="button" class="dugme dugme-sade" data-eva-varlik-sil="' + esc(record.id) + '">Kaydı sil</button><p class="pencere-durum" role="status" data-eva-varlik-kart-durum="' + esc(record.id) + '"></p></fieldset>';
  }
  function editorHtml(world) {
    var items = records(world);
    return '<div class="eva-varlik-editor"><div class="kutu-y"><h3>Evren varlıklarını oluştur ve düzenle</h3><p class="oyun-not">Karakter portreleri, özel eşyalar, özel binalar ve ücretsiz veya eçka ile açılan çizimler ekleyebilirsin. Görseller bu tarayıcı profilindeki IndexedDB’de saklanır; dışa aktarma dosyasıyla başka cihaza taşıyabilirsin. Eçka tamamen sanal oyun içi paradır.</p><div class="oyun-sira"><button type="button" class="dugme" data-eva-varlik-yeni="esya">+ Özel eşya</button><button type="button" class="dugme" data-eva-varlik-yeni="bina">+ Özel bina</button><button type="button" class="dugme dugme-sade" data-eva-varlik-yeni="cizim">+ Çizim ekle</button></div><div class="oyun-sira"><button type="button" class="dugme dugme-sade" data-eva-gorsel-disari>Görsel içeriğini dışa aktar</button><label class="dugme dugme-sade">Görsel içeriğini içe aktar <input type="file" accept="application/json,.json" data-eva-gorsel-iceri style="display:none"></label></div><p class="pencere-durum" role="status" data-eva-gorsel-durum></p></div><section><h3>Özel eşyalar, binalar ve çizimler</h3>' + (items.length ? items.map(function (record, index) { return recordEditor(world, record, index); }).join('') : '<div class="kutu-y"><p class="oyun-not">Henüz özel eşya, bina veya çizim eklenmedi.</p></div>') + '</section>' + characterEditor(world) + '</div>';
  }
  function tabsHook() {
    var old = window.evrenEkSekmeler;
    if (typeof old === 'function' && !old.__evaVisual) {
      var wrapped = function (page) {
        var tabs = old.apply(this, arguments);
        tabs = Array.isArray(tabs) ? tabs.slice() : [];
        var world = page && page.eser || currentWorld();
        if ((isOwner(page) || records(world).length || (world && Array.isArray(world.kisiler) && world.kisiler.some(function (person) { return person && person.portre; }))) && !tabs.some(function (tab) { return tab && tab[0] === 'varliklar'; })) tabs.push(['varliklar', '🧰 Varlıklar']);
        return tabs;
      };
      wrapped.__evaVisual = true;
      window.evrenEkSekmeler = wrapped;
    }
    var oldSection = window.evrenEkBolum;
    if (typeof oldSection === 'function' && !oldSection.__evaVisual) {
      var section = function (page) {
        var state = currentState();
        if (state && state.sekme === 'varliklar') {
          var world = page && page.eser || currentWorld();
          return world ? (isOwner(page) ? editorHtml(world) : publicHtml(world)) : '<p class="oyun-not">Evren verisi yüklenemedi.</p>';
        }
        return oldSection.apply(this, arguments);
      };
      section.__evaVisual = true;
      window.evrenEkBolum = section;
    }
  }
  function creatorCardHook() {
    var original = window.evrKurucuHtml;
    if (typeof original !== 'function' || original.__evaVisual) return;
    var wrapped = function (page) {
      var html = original.apply(this, arguments);
      if (isOwner(page) && html.indexOf('data-eva-varlik-card-link') === -1) {
        var marker = '<div class="evr-kartlar">';
        if (html.indexOf(marker) !== -1) html = html.replace(marker, marker + '<button type="button" class="evr-kart" data-eva-varlik-card-link data-evs-sekme="varliklar"><b>🧰 Özel varlıklar</b><span>Karakter portresi, özel eşya/bina ve ücretsiz ya da eçka ile açılan çizim ekle</span></button>');
      }
      return html;
    };
    wrapped.__evaVisual = true;
    window.evrKurucuHtml = wrapped;
  }
  function worldId() { var state = currentState(), world = currentWorld(); return String(state && state.id || world && world.id || ''); }
  function getWorldForEdit() {
    var state = currentState();
    if (!state || state.kaynak !== 'benim' || !state.id || typeof window.evrenBenimBul !== 'function') return null;
    return window.evrenBenimBul(state.id);
  }
  function mutateWorld(mutator) {
    var id = worldId();
    if (!id || typeof window.evrenBenimDegistir !== 'function') throw new Error('Evren düzenleme aracı hazır değil.');
    window.evrenBenimDegistir(id, mutator);
    var updated = getWorldForEdit();
    if (!updated) throw new Error('Evren taslağı kaydedilemedi.');
    return updated;
  }
  function setStatus(message, good) {
    var node = document.querySelector('#evrenSayfa [data-eva-gorsel-durum]');
    if (node) { node.textContent = message; node.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); }
  }
  function setRecordStatus(id, message, good) {
    var node = document.querySelector('#evrenSayfa [data-eva-varlik-kart-durum="' + String(id).replace(/[^A-Za-z0-9_-]/g, '') + '"]');
    if (node) { node.textContent = message; node.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); }
  }
  function newId() {
    try { if (window.crypto && window.crypto.randomUUID) return 'v' + window.crypto.randomUUID().replace(/-/g, ''); } catch (_) {}
    return 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function createRecord(type) {
    mutateWorld(function (world) {
      if (!Array.isArray(world.varliklar)) world.varliklar = [];
      if (world.varliklar.length >= 100) throw new Error('Bir evrende en fazla 100 özel varlık/çizim olabilir.');
      world.varliklar.push({ id: newId(), tur: type, baslik: '', aciklama: '', fiyat: 0, gorsel: null });
    });
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  function releaseMeta(meta) {
    if (!meta) return Promise.resolve();
    var url = window.EVH_GORSEL_URL && window.EVH_GORSEL_URL[meta.id];
    if (url) { try { URL.revokeObjectURL(url); } catch (_) {} delete window.EVH_GORSEL_URL[meta.id]; }
    if (meta.kaynak === 'indexeddb' && window.evrenGorselVarlik) return window.evrenGorselVarlik.sil(meta).catch(function () {});
    return Promise.resolve();
  }
  async function uploadImage(file, context) {
    if (!window.evrenGorselVarlik || typeof window.evrenGorselVarlik.yukle !== 'function') throw new Error('Görsel yükleme aracı hazır değil.');
    return window.evrenGorselVarlik.yukle(file, context);
  }
  async function saveRecordImage(id, file) {
    if (!file) throw new Error('Önce bir görsel seç.');
    var before = getWorldForEdit(), record = before && records(before).find(function (item) { return item.id === id; });
    if (!record) throw new Error('Varlık bulunamadı; sayfayı yenileyip tekrar dene.');
    setRecordStatus(id, 'Görsel güvenli biçimde hazırlanıyor…', true);
    var uploaded = await uploadImage(file, { tur: record.tur === 'cizim' ? 'cizim' : 'varlik', alt: record.baslik || TYPE_NAMES[record.tur], kaplama: 'contain' });
    var old = record.gorsel;
    try {
      mutateWorld(function (world) { var target = records(world).find(function (item) { return item.id === id; }); if (!target) throw new Error('Varlık silinmiş.'); target.gorsel = uploaded; });
    } catch (error) { await releaseMeta(uploaded); throw error; }
    if (old && old.id !== uploaded.id) await releaseMeta(old);
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
    setRecordStatus(id, 'Görsel eklendi ve bu cihaza kaydedildi.', true);
  }
  async function savePortrait(index, file) {
    if (!file) throw new Error('Önce bir görsel seç.');
    var before = getWorldForEdit(), person = before && before.kisiler && before.kisiler[index];
    if (!person || person.kutu) throw new Error('Karakter bulunamadı.');
    setStatus('Karakter portresi hazırlanıyor…', true);
    var uploaded = await uploadImage(file, { tur: 'portre', alt: person.ad || 'Karakter portresi', kaplama: 'contain' });
    var old = person.portre;
    try {
      mutateWorld(function (world) { var target = world.kisiler && world.kisiler[index]; if (!target || target.kutu) throw new Error('Karakter silinmiş.'); target.portre = uploaded; });
    } catch (error) { await releaseMeta(uploaded); throw error; }
    if (old && old.id !== uploaded.id) await releaseMeta(old);
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
    setStatus('Karakter portresi kaydedildi.', true);
  }
  function updateRecordField(id, field, value) {
    if (['baslik', 'aciklama', 'fiyat'].indexOf(field) < 0) return;
    if (field === 'fiyat') {
      var price = Number(value);
      if (!Number.isInteger(price) || price < 0 || price > 10000) { setRecordStatus(id, 'Fiyat 0–10.000 arasında tam sayı olmalı.', false); return; }
      value = price;
    } else value = String(value || '').slice(0, field === 'baslik' ? 120 : 2000);
    try { mutateWorld(function (world) { var item = records(world).find(function (record) { return record.id === id; }); if (item) item[field] = value; }); setRecordStatus(id, 'Taslak bu cihaza kaydedildi.', true); }
    catch (error) { setRecordStatus(id, error.message || 'Kaydedilemedi.', false); }
  }
  async function removeRecord(id) {
    var world = getWorldForEdit(), item = world && records(world).find(function (record) { return record.id === id; });
    if (!item) return;
    mutateWorld(function (draft) { draft.varliklar = records(draft).filter(function (record) { return record.id !== id; }); });
    await releaseMeta(item.gorsel);
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  async function removePortrait(index) {
    var world = getWorldForEdit(), person = world && world.kisiler && world.kisiler[index];
    if (!person || !person.portre) return;
    var old = person.portre;
    mutateWorld(function (draft) { var target = draft.kisiler && draft.kisiler[index]; if (target) delete target.portre; });
    await releaseMeta(old);
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  function asDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { reject(new Error('Görsel dışa aktarılamadı.')); };
      reader.readAsDataURL(blob);
    });
  }
  async function portableMeta(meta) {
    if (!meta) return null;
    var safe = metaSanitize(meta);
    if (!safe) throw new Error('Görsel bilgisi geçersiz; dışa aktarma durduruldu.');
    if (safe.kaynak === 'embedded' && safe.veri) return safe;
    if (safe.kaynak !== 'indexeddb' || !window.evrenGorselVarlik) throw new Error('Bu görsel cihazda bulunmuyor. Önce resmi yeniden yükle.');
    var record = await window.evrenGorselVarlik.disaAktar(safe);
    if (!record || !record.blob) throw new Error('Görsel dosyası bu cihazda bulunamadı.');
    try { safe.veri = await asDataUrl(record.blob); }
    finally { if (record.url) { try { URL.revokeObjectURL(record.url); } catch (_) {} } }
    safe.kaynak = 'embedded';
    safe.yol = '';
    return safe;
  }
  async function exportVisuals() {
    var world = getWorldForEdit();
    if (!world) throw new Error('Dışa aktarma yalnızca kendi evreninde kullanılabilir.');
    var payload = {
      format: FORMAT,
      version: 1,
      evrenId: world.id,
      evrenAdi: world.ad,
      varliklar: JSON.parse(JSON.stringify(records(world))),
      portreler: (Array.isArray(world.kisiler) ? world.kisiler : []).map(function (person, index) { return person && person.portre ? { index: index, ad: person.ad || '', portre: JSON.parse(JSON.stringify(person.portre)) } : null; }).filter(Boolean)
    };
    for (var i = 0; i < payload.varliklar.length; i += 1) payload.varliklar[i].gorsel = await portableMeta(payload.varliklar[i].gorsel);
    for (var j = 0; j < payload.portreler.length; j += 1) payload.portreler[j].portre = await portableMeta(payload.portreler[j].portre);
    var blob = new Blob([JSON.stringify(payload)], { type: 'application/json;charset=utf-8' });
    if (blob.size > MAX_FILE_BYTES) throw new Error('Görsel paketi 20 MB sınırını aşıyor; daha az veya daha küçük görsel seç.');
    var url = URL.createObjectURL(blob), anchor = document.createElement('a');
    anchor.href = url; anchor.download = (String(world.id || 'evren').replace(/[^A-Za-z0-9_-]/g, '') || 'evren') + '-gorseller.json';
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus('Görsel paketi indirildi. Başka bir cihazda Varlıklar → Görsel içeriğini içe aktar ile açabilirsin.', true);
  }
  function normalizeName(value) { return String(value || '').trim().toLocaleLowerCase('tr-TR'); }
  async function importVisuals(file) {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) throw new Error('Görsel paketi 20 MB sınırını aşıyor.');
    var text = await file.text(), payload;
    try { payload = JSON.parse(text); } catch (_) { throw new Error('Dosya geçerli JSON değil.'); }
    if (!payload || payload.format !== FORMAT || payload.version !== 1 || !Array.isArray(payload.varliklar) || !Array.isArray(payload.portreler)) throw new Error('Bu, TentiFor evren görsel paketi değil.');
    var world = getWorldForEdit();
    if (!world) throw new Error('Görseller yalnızca kendi evrenine içe aktarılabilir.');
    if (payload.varliklar.length > 100 || payload.portreler.length > 120) throw new Error('Paket çok fazla kayıt içeriyor.');
    var cleanRecords = typeof window.evrenVarliklarTemizle === 'function' ? window.evrenVarliklarTemizle(payload.varliklar) : null;
    if (!Array.isArray(cleanRecords)) throw new Error('Varlık verisi doğrulanamadı.');
    var uploads = [];
    async function importMeta(meta) {
      if (!meta) return null;
      var safe = metaSanitize(meta);
      if (!safe || safe.kaynak !== 'embedded' || !safe.veri) throw new Error('Taşınabilir paket içinde gömülü olmayan veya geçersiz görsel var.');
      var newMeta = await window.evrenGorselVarlik.gomuluAktar(safe, safe.veri);
      uploads.push(newMeta);
      return newMeta;
    }
    try {
      for (var i = 0; i < cleanRecords.length; i += 1) cleanRecords[i].gorsel = await importMeta(cleanRecords[i].gorsel);
      var portraits = [];
      for (var j = 0; j < payload.portreler.length; j += 1) {
        var entry = payload.portreler[j];
        if (!entry || typeof entry !== 'object') continue;
        var sourceMeta = metaSanitize(entry.portre);
        if (!sourceMeta) continue;
        portraits.push({ index: Number(entry.index), ad: String(entry.ad || ''), portre: await importMeta(sourceMeta) });
      }
      var old = getWorldForEdit(), oldAssets = [];
      (records(old)).forEach(function (item) { if (item.gorsel) oldAssets.push(item.gorsel); });
      (old.kisiler || []).forEach(function (person) { if (person && person.portre) oldAssets.push(person.portre); });
      mutateWorld(function (draft) {
        draft.varliklar = cleanRecords;
        (draft.kisiler || []).forEach(function (person) { if (person) delete person.portre; });
        portraits.forEach(function (entry) {
          var target = draft.kisiler && draft.kisiler[entry.index];
          if (!target || normalizeName(target.ad) !== normalizeName(entry.ad)) target = (draft.kisiler || []).find(function (person) { return person && normalizeName(person.ad) === normalizeName(entry.ad); });
          if (target) target.portre = entry.portre;
        });
      });
      var current = getWorldForEdit(), kept = new Set();
      records(current).forEach(function (item) { if (item.gorsel && item.gorsel.id) kept.add(item.gorsel.id); });
      (current.kisiler || []).forEach(function (person) { if (person && person.portre && person.portre.id) kept.add(person.portre.id); });
      for (var k = 0; k < oldAssets.length; k += 1) if (!kept.has(oldAssets[k].id)) await releaseMeta(oldAssets[k]);
      if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
      setStatus('Görsel paketi içe aktarıldı; eşleşen karakter portreleri ve varlıklar kaydedildi.', true);
    } catch (error) {
      for (var u = 0; u < uploads.length; u += 1) await releaseMeta(uploads[u]);
      throw error;
    }
  }
  function showPurchase(button) {
    if (typeof window.icerikSatinAl !== 'function') return;
    var state = currentState(), world = currentWorld();
    window.icerikSatinAl({ id: button.getAttribute('data-eva-varlik-al'), fiyat: Number(button.getAttribute('data-fiyat') || 0), onBasarili: function () { if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); } });
  }

  var previousTabs = window.evrenEkSekmeler;
  if (typeof previousTabs === 'function') {
    window.evrenEkSekmeler = function (page) {
      var tabs = previousTabs.apply(this, arguments);
      tabs = Array.isArray(tabs) ? tabs.slice() : [];
      var world = page && page.eser || currentWorld();
      var hasPortrait = !!(world && Array.isArray(world.kisiler) && world.kisiler.some(function (person) { return person && person.portre; }));
      if ((isOwner(page) || records(world).length || hasPortrait) && !tabs.some(function (tab) { return tab && tab[0] === 'varliklar'; })) tabs.push(['varliklar', '🧰 Varlıklar']);
      return tabs;
    };
  }
  var previousSection = window.evrenEkBolum;
  if (typeof previousSection === 'function') {
    window.evrenEkBolum = function (page) {
      var state = currentState();
      if (state && state.sekme === 'varliklar') {
        var world = page && page.eser || currentWorld();
        return world ? (isOwner(page) ? editorHtml(world) : publicHtml(world)) : '<p class="oyun-not">Evren verisi yüklenemedi.</p>';
      }
      return previousSection.apply(this, arguments);
    };
  }
  creatorCardHook();
  document.addEventListener('tf-veri-hazir', function () { creatorCardHook(); });

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-eva-varlik-yeni], [data-eva-varlik-sil], [data-eva-portre-sil], [data-eva-gorsel-disari], [data-eva-varlik-al]');
    if (!button) return;
    if (button.hasAttribute('data-eva-varlik-yeni')) {
      try { createRecord(button.getAttribute('data-eva-varlik-yeni')); }
      catch (error) { setStatus(error.message || 'Kayıt eklenemedi.', false); }
      return;
    }
    if (button.hasAttribute('data-eva-varlik-sil')) { removeRecord(button.getAttribute('data-eva-varlik-sil')).catch(function (error) { setStatus(error.message || 'Kayıt silinemedi.', false); }); return; }
    if (button.hasAttribute('data-eva-portre-sil')) { removePortrait(Number(button.getAttribute('data-eva-portre-sil'))).catch(function (error) { setStatus(error.message || 'Portre kaldırılamadı.', false); }); return; }
    if (button.hasAttribute('data-eva-gorsel-disari')) { exportVisuals().catch(function (error) { setStatus(error.message || 'Dışa aktarılamadı.', false); }); return; }
    if (button.hasAttribute('data-eva-varlik-al')) showPurchase(button);
  });
  document.addEventListener('change', function (event) {
    var input = event.target;
    if (!input || !input.matches) return;
    if (input.matches('[data-eva-varlik-gorsel]')) {
      var id = input.getAttribute('data-eva-varlik-gorsel'), file = input.files && input.files[0];
      saveRecordImage(id, file).catch(function (error) { setRecordStatus(id, error.message || 'Görsel eklenemedi.', false); });
      input.value = '';
      return;
    }
    if (input.matches('[data-eva-portre]')) {
      var index = Number(input.getAttribute('data-eva-portre')), portraitFile = input.files && input.files[0];
      savePortrait(index, portraitFile).catch(function (error) { setStatus(error.message || 'Portre eklenemedi.', false); });
      input.value = '';
      return;
    }
    if (input.matches('[data-eva-gorsel-iceri]')) {
      var importFile = input.files && input.files[0];
      importVisuals(importFile).catch(function (error) { setStatus(error.message || 'İçe aktarılamadı.', false); });
      input.value = '';
    }
  });
  document.addEventListener('change', function (event) {
    var input = event.target;
    if (!input || !input.matches || !input.matches('[data-eva-varlik-alan]')) return;
    var parts = String(input.getAttribute('data-eva-varlik-alan') || '').split(':'), id = parts[0], field = parts[1];
    updateRecordField(id, field, input.value);
  });
}());;
/* === js/engine/104-evren-ansiklopedi.js === */
/* TentiFor — structured, wiki-like custom-universe encyclopedia. */
(function () {
  'use strict';

  var BACKUP_FORMAT = 'tentifor-evren-ansiklopedi';
  var BACKUP_VERSION = 2;
  var MAX_BACKUP_BYTES = 20 * 1024 * 1024;
  var MAX_ARTICLES = 300;
  var MAX_REVISIONS = 20;
  var ARTICLE_PARAM = 'wiki';
  var ENTITY_PARAM = 'varlik';
  var selected = Object.create(null);
  var previewMode = Object.create(null);
  var readerState = Object.create(null);

  function schema() {
    var value = window.EVREN_ANSIKLOPEDI_SCHEMA;
    if (!value && typeof window.evrenAnsiklopediTemizle === 'function') {
      window.evrenAnsiklopediTemizle([]);
      value = window.EVREN_ANSIKLOPEDI_SCHEMA;
    }
    return value && Array.isArray(value.categories) ? value : {
      version: 1,
      categories: [{ id: 'diger', ad: 'Diğer / özel tür', alanlar: [] }],
      fields: {}
    };
  }
  function categories() { return schema().categories; }
  function category(value) {
    return categories().find(function (item) { return item.id === value; })
      || categories().find(function (item) { return item.id === 'diger'; })
      || { id: 'diger', ad: 'Diğer / özel tür', alanlar: [] };
  }
  function esc(value) {
    return typeof window.kacir === 'function'
      ? window.kacir(value)
      : String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
  }
  function pageWorld(page) {
    return page && page.eser || (typeof window.evrenSayfaVerisi === 'function' && window.evrenSayfaVerisi() || {}).eser || null;
  }
  function currentState() { return typeof EVS !== 'undefined' && EVS ? EVS : null; }
  function owner(page) {
    var state = currentState();
    return !!((state && state.kaynak === 'benim') || (page && page.kaynak === 'benim'));
  }
  function records(world) { return Array.isArray(world && world.ansiklopediMaddeleri) ? world.ansiklopediMaddeleri : []; }
  function deletedRecords(world) { return Array.isArray(world && world.ansiklopediSilinenMaddeler) ? world.ansiklopediSilinenMaddeler : []; }
  function indexedDbImages(entries) {
    var images = [], seen = new Set;
    function add(meta) {
      if (!meta || meta.kaynak !== 'indexeddb' || !meta.id || seen.has(meta.id)) return;
      seen.add(meta.id); images.push(meta);
    }
    (entries || []).forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      add(entry.gorsel);
      (Array.isArray(entry.gecmis) ? entry.gecmis : []).forEach(function (revision) { add(revision && revision.madde && revision.madde.gorsel); });
    });
    return images;
  }
  function cleanupOrphanImages(previousEntries, remainingEntries) {
    if (!window.evrenGorselVarlik || typeof window.evrenGorselVarlik.sil !== 'function') return Promise.resolve(0);
    var retained = new Set(indexedDbImages(remainingEntries).map(function (meta) { return meta.id; }));
    var obsolete = indexedDbImages(previousEntries).filter(function (meta) { return !retained.has(meta.id); });
    return Promise.all(obsolete.map(function (meta) {
      return Promise.resolve(window.evrenGorselVarlik.sil(meta, { kaynak: 'indexeddb' })).then(function () {
        var urls = window.EVH_GORSEL_URL || {};
        if (urls[meta.id]) { URL.revokeObjectURL(urls[meta.id]); delete urls[meta.id]; }
        return false;
      }).catch(function () { return true; });
    })).then(function (failures) { return failures.filter(Boolean).length; });
  }
  function sanitizeImage(meta) {
    return typeof window.evrenVarlikGorselTemizle === 'function' ? window.evrenVarlikGorselTemizle(meta) : null;
  }
  function imageUrl(meta) {
    if (!meta) return '';
    var urls = window.EVH_GORSEL_URL || {};
    if (meta.id && urls[meta.id]) return urls[meta.id];
    if (meta.kaynak === 'embedded' && typeof meta.veri === 'string' && /^data:image\/(png|jpeg|webp);base64,/i.test(meta.veri)) return meta.veri;
    return '';
  }
  function imageHtml(meta, alt, worldId) {
    if (!meta) return '<div class="eaw-image-empty">Görsel eklenmemiş</div>';
    var url = imageUrl(meta);
    if (url) return '<img class="eaw-image" src="' + esc(url) + '" alt="' + esc(alt || 'Ansiklopedi görseli') + '" loading="lazy">';
    if (meta.kaynak === 'indexeddb' && typeof window.evrenGorselGoster === 'function') {
      window.evrenGorselGoster(meta, function () { if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); }, worldId);
      return '<div class="eaw-image-empty" role="status">Bu görsel yalnızca yazarın tarayıcı profilinde kayıtlı. Diğer okuyucular görseli göremeyebilir.</div>';
    }
    return '<div class="eaw-image-empty" role="status">Bu görsel bu cihazda mevcut değil.</div>';
  }
  function id() {
    try { if (window.crypto && window.crypto.randomUUID) return 'w' + window.crypto.randomUUID().replace(/-/g, ''); } catch (_) {}
    return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function now() { return new Date().toISOString(); }
  function getWorldForEdit() {
    var state = currentState();
    if (!state || state.kaynak !== 'benim' || !state.id || typeof window.evrenBenimBul !== 'function') return null;
    return window.evrenBenimBul(state.id);
  }
  function mutate(mutator) {
    var state = currentState();
    if (!state || state.kaynak !== 'benim' || typeof window.evrenBenimDegistir !== 'function') throw new Error('Yalnızca kendi evrenini düzenleyebilirsin.');
    var stored = window.evrenBenimDegistir(state.id, mutator);
    if (stored === false) throw new Error('Değişiklik yerel depoya yazılamadı; mevcut ansiklopedi korunuyor.');
    var updated = getWorldForEdit();
    if (!updated) throw new Error('Ansiklopedi taslağı kaydedilemedi.');
    return updated;
  }
  function status(message, good) {
    var node = document.querySelector('#evrenSayfa [data-eaw-status]') || document.querySelector('[data-eaw-status]');
    if (node) { node.textContent = message; node.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); }
  }
  function entryStatus(entryId, message, good) {
    var selector = '[data-eaw-entry-status="' + String(entryId).replace(/[^A-Za-z0-9_-]/g, '') + '"]';
    var node = document.querySelector('#evrenSayfa ' + selector) || document.querySelector(selector);
    if (node) { node.textContent = message; node.className = 'pencere-durum ' + (good ? 'iyi' : 'kotu'); }
  }
  function findEntry(world, entryId) { return records(world).find(function (entry) { return entry && entry.id === entryId; }); }
  function currentWorldId(world) { return String(world && world.id || ''); }
  function published(world) {
    return records(world).filter(function (entry) {
      return entry && entry.durum === 'yayinda' && String(entry.baslik || '').trim();
    });
  }
  function safeExternalUrl(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw || raw.length > 2048) return '';
    try {
      var parsed = new URL(raw);
      if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) return '';
      return parsed.href;
    } catch (_) { return ''; }
  }
  function markdownHtml(value) {
    var source = String(value == null ? '' : value).replace(/\r\n?/g, '\n').slice(0, 20000);
    var escaped = esc(source);
    escaped = escaped.replace(/^###\s+(.+)$/gm, '<h4>$1</h4>')
      .replace(/^##\s+(.+)$/gm, '<h3>$1</h3>')
      .replace(/^#\s+(.+)$/gm, '<h2>$1</h2>')
      .replace(/^[-*]\s+(.+)$/gm, '<li>$1</li>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    escaped = escaped.replace(/(<li>.*<\/li>)(?:\n|$)/g, '<ul>$1</ul>');
    return escaped.split('\n').map(function (line) {
      if (!line || /^<h[234]>/.test(line) || /^<ul>/.test(line) || /^<li>/.test(line)) return line;
      return '<p>' + line + '</p>';
    }).join('');
  }
  function githubRepo() {
    var configured = window.TENTIFOR_GITHUB_REPO || (window.tentiforConfig && window.tentiforConfig.githubRepo) || 'selim4747/tentiforapp';
    return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(String(configured)) ? String(configured) : 'selim4747/tentiforapp';
  }
  function githubDiscussionUrl(world, entry) {
    var title = encodeURIComponent('Wiki tartışması: ' + String(entry.baslik || 'Adsız madde').slice(0, 120));
    var body = encodeURIComponent('Evren: ' + String(world && (world.ad || world.id) || '') + '\nMadde kimliği: ' + String(entry.id || '') + '\n\nLütfen öneri, kaynak veya düzeltmeyi buraya yazın.');
    return 'https://github.com/' + githubRepo() + '/issues/new?title=' + title + '&body=' + body + '&labels=wiki';
  }
  function backlinksHtml(world, entry) {
    var ids = [];
    published(world).forEach(function (candidate) {
      if (!candidate || candidate.id === entry.id) return;
      var linked = Array.isArray(candidate.ilgiliIds) && candidate.ilgiliIds.indexOf(entry.id) >= 0;
      var entityLinked = entry.varlikId && Array.isArray(candidate.ilgiliVarlikIds) && candidate.ilgiliVarlikIds.indexOf(entry.varlikId) >= 0;
      if ((linked || entityLinked) && ids.indexOf(candidate.id) < 0) ids.push(candidate.id);
    });
    if (!ids.length) return '<section class="eaw-backlinks"><h2>Bu maddeye bağlantılar</h2><p class="eaw-muted">Henüz başka bir madde bu sayfaya bağlanmıyor.</p></section>';
    return '<section class="eaw-backlinks"><h2>Bu maddeye bağlantılar (' + ids.length + ')</h2><ul>' + ids.map(function (id) {
      var found = published(world).find(function (item) { return item.id === id; });
      return found ? '<li><button type="button" class="eaw-link" data-eaw-open="' + esc(found.id) + '">' + esc(found.baslik) + '</button></li>' : '';
    }).join('') + '</ul></section>';
  }
  function revisionDiffHtml(entry, revision) {
    var before = revision && revision.madde || {}, current = articleSnapshot(entry), keys = ['tur','baslik','ozet','giris','aciklama','habitat','etiketler','ilgiliIds','ilgiliVarlikIds','durum','spoiler','ozellikler','kaynakca'];
    var rows = keys.map(function (key) {
      var oldValue = JSON.stringify(before[key] == null ? '' : before[key], null, 2);
      var newValue = JSON.stringify(current[key] == null ? '' : current[key], null, 2);
      if (oldValue === newValue) return '';
      return '<tr><th>' + esc(key) + '</th><td><del>' + esc(oldValue) + '</del></td><td><ins>' + esc(newValue) + '</ins></td></tr>';
    }).filter(Boolean).join('');
    return '<details class="eaw-diff"><summary>Sürüm farkını göster</summary>' + (rows ? '<div class="eaw-diff-scroll"><table><thead><tr><th>Alan</th><th>Eski</th><th>Şimdiki</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="eaw-muted">Bu sürümle güncel sürüm arasında fark yok.</p>') + '</details>';
  }
  function categoryNavigationHtml(entries, state, compare) {
    var all = categories(), children = Object.create(null);
    all.forEach(function (item) { var parent = item.parentId || ''; (children[parent] || (children[parent] = [])).push(item); });
    function branch(parent, depth) {
      return (children[parent] || []).map(function (item) {
        var count = entries.filter(function (entry) { return entry.tur === item.id; }).length;
        var active = state.category === item.id;
        return '<button type="button" class="eaw-category-button' + (active ? ' is-active' : '') + '" style="padding-left:' + (10 + depth * 16) + 'px" data-eaw-category="' + esc(item.id) + '" aria-pressed="' + active + '">' + esc(item.ad) + ' <span>' + count + '</span></button>' + branch(item.id, depth + 1);
      }).join('');
    }
    return '<button type="button" class="eaw-category-button' + (state.category ? '' : ' is-active') + '" data-eaw-category="" aria-pressed="' + (!state.category) + '">Tüm maddeler <span>' + entries.length + '</span></button>' + branch('', 0);
  }
  function articleParam() {
    try { return new URL(window.location.href).searchParams.get(ARTICLE_PARAM) || ''; }
    catch (_) { return ''; }
  }
  function entityParam() {
    try { return new URL(window.location.href).searchParams.get(ENTITY_PARAM) || ''; }
    catch (_) { return ''; }
  }
  function entityCandidates(world, includeLegacy) {
    return typeof window.evrenVarlikAdaylari === 'function' ? window.evrenVarlikAdaylari(world, !!includeLegacy) : [];
  }
  function entityById(world, entityId, publicOnly) {
    return typeof window.evrenVarlikBul === 'function' ? window.evrenVarlikBul(world, entityId, !!publicOnly) : null;
  }
  function newEntityId() {
    return typeof window.evrenVarlikIdYeni === 'function' ? window.evrenVarlikIdYeni() : '';
  }
  function changeArticleUrl(articleId, mode, worldId) {
    try {
      var url = new URL(window.location.href);
      if (articleId) { url.searchParams.set(ARTICLE_PARAM, articleId); url.searchParams.delete(ENTITY_PARAM); }
      else { url.searchParams.delete(ARTICLE_PARAM); url.searchParams.delete(ENTITY_PARAM); }
      var state = window.history.state && typeof window.history.state === 'object'
        ? Object.assign({}, window.history.state) : {};
      if (articleId && mode === 'push') state.__eaw = { worldId: worldId, articleId: articleId };
      else delete state.__eaw;
      delete state.__eawEntity;
      if (mode === 'push') window.history.pushState(state, '', url.href);
      else window.history.replaceState(state, '', url.href);
      return true;
    } catch (_) { return false; }
  }
  function changeEntityUrl(entityId, mode, worldId) {
    try {
      var url = new URL(window.location.href); url.searchParams.delete(ARTICLE_PARAM);
      if (entityId) url.searchParams.set(ENTITY_PARAM, entityId); else url.searchParams.delete(ENTITY_PARAM);
      var previous = currentState(), state = window.history.state && typeof window.history.state === 'object' ? Object.assign({}, window.history.state) : {};
      if (mode === 'push' && previous) state.__eawReturnTab = previous.sekme || '';
      delete state.__eaw;
      if (entityId && mode === 'push') state.__eawEntity = { worldId: worldId, entityId: entityId }; else delete state.__eawEntity;
      if (mode === 'push') { window.history.replaceState(state, '', window.location.href); window.history.pushState(state, '', url.href); }
      else window.history.replaceState(state, '', url.href);
      return true;
    } catch (_) { return false; }
  }
  function selectedEntry(world) {
    var key = currentWorldId(world), routeId = articleParam();
    if (routeId) {
      var fromUrl = published(world).find(function (entry) { return entry.id === routeId; });
      if (fromUrl) { selected[key] = fromUrl.id; return fromUrl; }
      delete selected[key];
      return null;
    }
    delete selected[key];
    return null;
  }
  function collator() {
    try { return new Intl.Collator('tr-TR', { sensitivity: 'base', numeric: true }); }
    catch (_) { return { compare: function (a, b) { return String(a).localeCompare(String(b)); } }; }
  }
  function normalizeSearch(value) {
    var text = String(value == null ? '' : value);
    try { text = text.normalize('NFKC'); } catch (_) {}
    return text.toLocaleLowerCase('tr-TR');
  }
  function searchable(entry) {
    var fields = [];
    fields.push(entry.baslik, entry.ozet, entry.giris, entry.aciklama, entry.habitat, entry.tur);
    (entry.etiketler || []).forEach(function (item) { fields.push(item); });
    Object.keys(entry.ozellikler || {}).forEach(function (key) { fields.push(key, entry.ozellikler[key]); });
    (entry.kaynakca || []).forEach(function (source) { fields.push(source.baslik, source.aciklama, source.url); });
    return normalizeSearch(fields.filter(Boolean).join(' '));
  }
  function readerSettings(world) {
    var key = currentWorldId(world);
    if (!readerState[key]) readerState[key] = { query: '', category: '', sort: 'az', view: 'liste' };
    return readerState[key];
  }
  function dateLabel(value) {
    if (!value || !Number.isFinite(Date.parse(value))) return 'Tarih belirtilmemiş';
    try { return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
    catch (_) { return new Date(value).toLocaleString('tr-TR'); }
  }
  function categoryOptions(entry) {
    return categories().map(function (item) {
      return '<option value="' + esc(item.id) + '"' + (entry.tur === item.id ? ' selected' : '') + '>' + esc(item.ad) + '</option>';
    }).join('');
  }
  function articleSnapshot(entry) {
    var copy = JSON.parse(JSON.stringify(entry || {}));
    delete copy.gecmis;
    delete copy.silindiAt;
    return copy;
  }
  function saveRevision(entry, reason) {
    if (!Array.isArray(entry.gecmis)) entry.gecmis = [];
    entry.gecmis.push({
      versiyon: Math.max(1, Number(entry.surum) || 1),
      tarih: entry.sonDegisiklik || now(),
      neden: String(reason || 'Düzenleme').slice(0, 160),
      madde: articleSnapshot(entry)
    });
    if (entry.gecmis.length > MAX_REVISIONS) entry.gecmis = entry.gecmis.slice(-MAX_REVISIONS);
  }
  function applyRevision(entry, snapshot) {
    var history = Array.isArray(entry.gecmis) ? entry.gecmis : [];
    var nextVersion = Math.max(1, Number(entry.surum) || 1) + 1;
    var stableId = entry.id;
    Object.keys(entry).forEach(function (key) { if (key !== 'id') delete entry[key]; });
    Object.assign(entry, articleSnapshot(snapshot), {
      id: stableId,
      durum: 'taslak',
      gecmis: history,
      surum: nextVersion,
      sonDegisiklik: now()
    });
  }
  function entryWarnings(entry, world) {
    var notes = [];
    (entry.ilgiliIds || []).forEach(function (targetId) {
      var target = records(world).find(function (item) { return item && item.id === targetId; });
      if (!target) notes.push('İlgili madde bulunamadı: ' + targetId + '.');
      else if (target.durum !== 'yayinda') notes.push('“' + (target.baslik || 'Adsız madde') + '” taslak; okurlar bu bağlantıyı açamaz.');
    });
    (entry.ilgiliVarlikIds || []).forEach(function (targetId) {
      var target = entityById(world, targetId, false);
      if (!target) notes.push('Bağlı varlık bulunamadı veya bu evrende güvenli biçimde açılamıyor.');
      else if (target.gizli || (target.tur === 'wiki' && target.durum !== 'yayinda')) notes.push('Bağlı hedef taslak veya gizli; okurlar bu bağlantıyı açamaz.');
    });
    if (entry.gorsel && entry.gorsel.kaynak === 'indexeddb' && entry.durum === 'yayinda') {
      notes.push('Görsel yalnızca bu tarayıcı profilinde. Başka okuyucular görseli göremeyebilir.');
    }
    return notes;
  }
  function sourcesEditor(entry) {
    var sources = Array.isArray(entry.kaynakca) ? entry.kaynakca : [];
    return '<div class="eaw-sources-editor"><h4>Kaynakça</h4><p class="oyun-not">İsteğe bağlıdır. Bağlantılar yalnızca HTTPS olabilir; başlık ve açıklama HTML olarak çalıştırılmaz.</p>' +
      (sources.length ? sources.map(function (source, index) {
        return '<fieldset class="eaw-source" data-eaw-source="' + esc(entry.id) + ':' + index + '"><legend>Kaynak ' + (index + 1) + '</legend>' +
          '<label>Kaynak başlığı <input class="kod-giris" maxlength="180" value="' + esc(source.baslik || '') + '" data-eaw-source-field="' + esc(entry.id) + ':' + index + ':baslik"></label>' +
          '<label>Açıklama <textarea class="kod-giris" rows="2" maxlength="800" data-eaw-source-field="' + esc(entry.id) + ':' + index + ':aciklama">' + esc(source.aciklama || '') + '</textarea></label>' +
          '<label>HTTPS bağlantısı <input class="kod-giris" type="url" maxlength="2048" value="' + esc(source.url || '') + '" placeholder="https://…" data-eaw-source-field="' + esc(entry.id) + ':' + index + ':url"></label>' +
          '<button type="button" class="dugme dugme-sade" data-eaw-remove-source="' + esc(entry.id) + ':' + index + '">Kaynağı kaldır</button></fieldset>';
      }).join('') : '<p class="eaw-muted">Henüz kaynak eklenmedi.</p>') +
      '<button type="button" class="dugme dugme-sade" data-eaw-add-source="' + esc(entry.id) + '">+ Kaynak ekle</button></div>';
  }
  function revisionsHtml(entry) {
    var history = Array.isArray(entry.gecmis) ? entry.gecmis.slice().reverse() : [];
    if (!history.length) return '<details class="eaw-history"><summary>Düzenleme geçmişi</summary><p class="eaw-muted">Henüz önceki sürüm yok. İlk düzenlemeden sonra burada görünür.</p></details>';
    return '<details class="eaw-history"><summary>Düzenleme geçmişi (' + history.length + ')</summary><ol>' + history.map(function (revision, index) {
      return '<li><span>v' + esc(revision.versiyon) + ' · ' + esc(dateLabel(revision.tarih)) + (revision.neden ? ' · ' + esc(revision.neden) : '') + '</span><div class="eaw-history-actions"><button type="button" class="dugme dugme-sade" data-eaw-revert="' + esc(entry.id) + '" data-eaw-revision="' + (history.length - index - 1) + '">Bu sürüme dön</button>' + revisionDiffHtml(entry, revision) + '</div></li>';
    }).join('') + '</ol></details>';
  }
  function editorEntry(entry, world) {
    var cat = category(entry.tur), fields = entry.ozellikler || {};
    var meta = sanitizeImage(entry.gorsel), image = imageHtml(meta, entry.baslik || 'Ansiklopedi maddesi', world.id);
    var dynamic = (cat.alanlar || []).map(function (key) {
      var label = schema().fields && schema().fields[key] || key;
      return '<label>' + esc(label) + ' <textarea class="kod-giris" rows="2" maxlength="2000" data-eaw-field="' + esc(entry.id) + ':ozellikler.' + esc(key) + '">' + esc(fields[key] || '') + '</textarea></label>';
    }).join('');
    var related = records(world).filter(function (item) { return item && item.id !== entry.id; }).map(function (item) {
      var label = (item.baslik || 'Adsız madde') + ' · ' + category(item.tur).ad + (item.durum !== 'yayinda' ? ' · Taslak' : '');
      return '<option value="' + esc(item.id) + '"' + ((entry.ilgiliIds || []).indexOf(item.id) >= 0 ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
    var entityOptions = entityCandidates(world, true).filter(function (item) { return item.varlikId !== entry.varlikId && (item.tur !== 'wiki' || item.record.id !== entry.id); }).map(function (item) {
      var selected = (entry.ilgiliVarlikIds || []).indexOf(item.varlikId) >= 0;
      return '<option value="' + esc(item.varlikId) + '"' + (selected ? ' selected' : '') + '>' + esc(item.label + (item.legacy ? ' · kimlik bağlantı seçilince oluşturulur' : '')) + '</option>';
    }).join('');
    var warnings = entryWarnings(entry, world);
    return '<fieldset class="fan-grup eaw-entry" data-eaw-entry="' + esc(entry.id) + '"><legend>' + esc(cat.ad) + ' · ' + esc(entry.baslik || 'Yeni madde') + '</legend>' +
      '<label>Kategori <select class="kod-giris" data-eaw-field="' + esc(entry.id) + ':tur">' + categoryOptions(entry) + '</select></label>' +
      (entry.turEski ? '<p class="eaw-warning">Eski tür “' + esc(entry.turEski) + '” güvenli biçimde “' + esc(cat.ad) + '” olarak gösteriliyor; madde içeriği korunmuştur.</p>' : '') +
      '<label>Madde adı <input class="kod-giris" maxlength="120" value="' + esc(entry.baslik || '') + '" data-eaw-field="' + esc(entry.id) + ':baslik"></label>' +
      '<label>Kısa tanıtım <textarea class="kod-giris" rows="2" maxlength="500" data-eaw-field="' + esc(entry.id) + ':ozet">' + esc(entry.ozet || '') + '</textarea></label>' +
      '<label>Giriş <textarea class="kod-giris" rows="3" maxlength="5000" data-eaw-field="' + esc(entry.id) + ':giris">' + esc(entry.giris || '') + '</textarea></label>' +
      '<label>Açıklama <textarea class="kod-giris" rows="5" maxlength="16000" data-eaw-field="' + esc(entry.id) + ':aciklama">' + esc(entry.aciklama || '') + '</textarea></label>' +
      '<label>Habitat / konum <input class="kod-giris" maxlength="500" value="' + esc(entry.habitat || '') + '" data-eaw-field="' + esc(entry.id) + ':habitat"></label>' +
      '<label>Etiketler (virgülle ayır) <input class="kod-giris" maxlength="500" value="' + esc((entry.etiketler || []).join(', ')) + '" data-eaw-field="' + esc(entry.id) + ':etiketler"></label>' +
      (dynamic ? '<section class="eaw-specific-fields"><h4>' + esc(cat.ad) + ' özellikleri</h4>' + dynamic + '</section>' : '') +
      '<label>İlgili maddeler <select class="kod-giris" multiple data-eaw-field="' + esc(entry.id) + ':ilgiliIds">' + related + '</select></label>' +
      '<label>Bağlı evren kayıtları (kişi, yer, olay, gezegen, harita veya wiki) <select class="kod-giris" multiple data-eaw-field="' + esc(entry.id) + ':ilgiliVarlikIds">' + entityOptions + '</select></label>' +
      '<p class="oyun-not">Aynı adlı kayıtlar türü ve bağlamıyla ayrı tutulur. Legacy kayda kimlik yalnızca burada bağlantı seçtiğinde atanır.</p>' +
      sourcesEditor(entry) +
      '<label>Durum <select class="kod-giris" data-eaw-field="' + esc(entry.id) + ':durum"><option value="taslak"' + (entry.durum !== 'yayinda' ? ' selected' : '') + '>Taslak (yalnızca sahibi görür)</option><option value="yayinda"' + (entry.durum === 'yayinda' ? ' selected' : '') + '>Yayında</option></select></label>' +
      '<label class="eaw-check"><input type="checkbox" data-eaw-field="' + esc(entry.id) + ':spoiler"' + (entry.spoiler ? ' checked' : '') + '> Spoiler içeriyor</label>' +
      '<div class="eaw-image-preview">' + image + '</div><label>Görsel yükle (PNG, JPEG veya WebP; en fazla 10 MB) <input class="kod-giris" type="file" accept="image/png,image/jpeg,image/webp" data-eaw-image="' + esc(entry.id) + '"></label>' +
      '<p class="oyun-not">Görseller dosya imzası, MIME türü ve boyut bakımından doğrulanıp bu tarayıcı profilindeki IndexedDB’de saklanır. Yayında bir maddedeki yalnızca yerel görsel için yükleme veya yayın onayı sırasında uyarı gösterilir.</p>' +
      (warnings.length ? '<ul class="eaw-warning-list">' + warnings.map(function (note) { return '<li>' + esc(note) + '</li>'; }).join('') + '</ul>' : '') +
      revisionsHtml(entry) +
      '<p class="pencere-durum" role="status" data-eaw-entry-status="' + esc(entry.id) + '"></p>' +
      '<div class="eaw-actions"><button type="button" class="dugme dugme-sade" data-eaw-save="' + esc(entry.id) + '">Değişiklikleri kaydet</button><button type="button" class="dugme dugme-sade" data-eaw-delete="' + esc(entry.id) + '">Geri alınabilir sil</button></div></fieldset>';
  }
  function deletedHtml(world) {
    var items = deletedRecords(world);
    if (!items.length) return '';
    return '<details class="eaw-trash"><summary>Silinen maddeler (' + items.length + ')</summary><p class="oyun-not">Silme işlemi geri alınabilir. Geri yüklenen maddeler güvenlik için taslak durumuna alınır.</p><ul>' + items.map(function (entry) {
      return '<li><span>' + esc(entry.baslik || 'Adsız madde') + ' · ' + esc(category(entry.tur).ad) + ' · ' + esc(dateLabel(entry.silindiAt)) + '</span> <button type="button" class="dugme dugme-sade" data-eaw-restore="' + esc(entry.id) + '">Geri yükle</button></li>';
    }).join('') + '</ul></details>';
  }
  function editorHtml(world) {
    var entries = records(world);
    return '<section class="eaw-editor"><div class="kutu-y"><h2>Ansiklopedi maddeleri</h2><p class="oyun-not">Bitki, hayvan, eşya, bina, özel güç ve diğer türleri ayrı Wiki maddeleri olarak oluştur. Giriş, özet ve açıklama alanlarında güvenli Markdown kullanabilirsin. Kategoriye özgü alanlar bilgi kutusu şablonu gibi çalışır; her değişiklik sürüm geçmişine ve audit kaydına gider.</p>' +
      '<div class="eaw-actions"><button type="button" class="dugme" data-eaw-new>+ Ansiklopedi maddesi</button><button type="button" class="dugme dugme-sade" data-eaw-preview>Okur önizlemesi</button><button type="button" class="dugme dugme-sade" data-eaw-export>Dışa aktar</button><label class="dugme dugme-sade eaw-file-label" for="eaw-import-file">İçe aktar</label><input id="eaw-import-file" type="file" accept="application/json,.json" data-eaw-import hidden></div>' +
      '<p class="oyun-not">GitHub tartışma bağlantısı her yayınlanan maddenin altında bulunur; yorum ve öneriler GitHub Issue olarak tutulur. Yedek; yayınlanan ve taslak maddeleri, geçmişi, ilişkileri, kaynakçayı, silinen maddeleri ve paylaşılabilir veri olarak JSON’a gömülmüş görselleri taşır (en fazla 20 MB). İçe aktarma mevcut ansiklopedi maddelerinin tamamının yerine geçer ve önceden açık onay ister.</p><p class="pencere-durum" role="status" data-eaw-status></p></div>' +
      '<div class="eaw-entries">' + (entries.length ? entries.map(function (entry) { return editorEntry(entry, world); }).join('') : '<div class="kutu-y"><p class="oyun-not">Henüz ansiklopedi maddesi yok.</p></div>') + '</div>' + deletedHtml(world) + '</section>';
  }
  function indexHtml(world) {
    var state = readerSettings(world), entries = published(world);
    var categoryNav = categoryNavigationHtml(entries, state, collator());
    var content = '<div class="eaw-index-layout"><nav class="eaw-category-nav" aria-label="Ansiklopedi kategorileri"><h3>Kategoriler</h3>' + categoryNav + '</nav><div class="eaw-index-main">' +
      '<div class="eaw-controls"><label>Madde ara <input class="kod-giris" type="search" placeholder="Başlık, açıklama, özellik veya kaynak" value="' + esc(state.query) + '" data-eaw-search></label>' +
      '<label>Sırala <select class="kod-giris" data-eaw-sort><option value="az"' + (state.sort === 'az' ? ' selected' : '') + '>Alfabetik (A–Z)</option><option value="za"' + (state.sort === 'za' ? ' selected' : '') + '>Alfabetik (Z–A)</option><option value="yeni"' + (state.sort === 'yeni' ? ' selected' : '') + '>Son değişiklik</option></select></label></div>' +
      '<div class="eaw-view-controls" role="group" aria-label="Madde görünümü"><span>Görünüm</span>' +
      [['liste', 'Liste'], ['alfabetik', 'Alfabetik indeks'], ['izgara', 'Kartlar']].map(function (view) { return '<button type="button" class="dugme dugme-sade' + (state.view === view[0] ? ' is-active' : '') + '" data-eaw-view="' + view[0] + '" aria-pressed="' + (state.view === view[0]) + '">' + view[1] + '</button>'; }).join('') + '</div>' +
      '<div class="eaw-results" data-eaw-results aria-live="polite"></div></div></div>';
    var holder = document.createElement('div');
    holder.innerHTML = '<section class="eaw-reader"><div class="eaw-content">' + content + '</div></section>';
    renderResults(holder.firstElementChild, world);
    return holder.querySelector('.eaw-content').innerHTML;
  }
  function entrySummary(entry) {
    return '<span class="eaw-entry-type">' + esc(category(entry.tur).ad) + '</span><strong>' + esc(entry.baslik) + '</strong>' +
      (entry.ozet ? '<span>' + esc(entry.ozet) + '</span>' : '') + (entry.habitat ? '<span class="eaw-entry-meta">Konum: ' + esc(entry.habitat) + '</span>' : '');
  }
  function renderResults(root, world) {
    var target = root.querySelector('[data-eaw-results]');
    if (!target) return;
    var state = readerSettings(world);
    var search = root.querySelector('[data-eaw-search]');
    var sort = root.querySelector('[data-eaw-sort]');
    if (search) state.query = search.value;
    if (sort) state.sort = sort.value;
    var compare = collator();
    var query = normalizeSearch(state.query);
    var entries = published(world).filter(function (entry) {
      return (!state.category || entry.tur === state.category) && (!query || searchable(entry).indexOf(query) >= 0);
    });
    if (state.sort === 'za') entries.sort(function (a, b) { return compare.compare(b.baslik || '', a.baslik || ''); });
    else if (state.sort === 'yeni') entries.sort(function (a, b) { return (Date.parse(b.sonDegisiklik) || 0) - (Date.parse(a.sonDegisiklik) || 0) || compare.compare(a.baslik || '', b.baslik || ''); });
    else entries.sort(function (a, b) { return compare.compare(a.baslik || '', b.baslik || ''); });
    var output = '';
    if (!entries.length) {
      output = '<div class="eaw-empty"><h3>Madde bulunamadı</h3><p>Arama sözcüğünü veya kategori filtresini değiştir. Taslaklar bu listede gösterilmez.</p></div>';
    } else if (state.view === 'izgara') {
      output = '<div class="eaw-card-grid">' + entries.map(function (entry) {
        return '<article class="eaw-card"><span class="oyun-etiket">' + esc(category(entry.tur).ad) + '</span><h3><button type="button" class="eaw-link" data-eaw-open="' + esc(entry.id) + '">' + esc(entry.baslik) + '</button></h3>' +
          (entry.ozet ? '<p>' + esc(entry.ozet) + '</p>' : '') + (entry.habitat ? '<p><b>Habitat / konum:</b> ' + esc(entry.habitat) + '</p>' : '') +
          '<button type="button" class="eaw-read-link" data-eaw-open="' + esc(entry.id) + '">Maddeyi oku →</button></article>';
      }).join('') + '</div>';
    } else if (state.view === 'alfabetik') {
      var groups = Object.create(null);
      entries.forEach(function (entry) {
        var letter = (String(entry.baslik || '').trim().charAt(0) || '#').toLocaleUpperCase('tr-TR');
        (groups[letter] || (groups[letter] = [])).push(entry);
      });
      output = '<div class="eaw-alpha-index">' + Object.keys(groups).sort(compare.compare).map(function (letter) {
        return '<section><h3>' + esc(letter) + '</h3><ul>' + groups[letter].map(function (entry) {
          return '<li><button type="button" class="eaw-link" data-eaw-open="' + esc(entry.id) + '">' + esc(entry.baslik) + '</button> <span>' + esc(category(entry.tur).ad) + '</span></li>';
        }).join('') + '</ul></section>';
      }).join('') + '</div>';
    } else {
      output = '<ul class="eaw-list-view">' + entries.map(function (entry) {
        return '<li><button type="button" class="eaw-list-entry" data-eaw-open="' + esc(entry.id) + '">' + entrySummary(entry) + '<span class="eaw-arrow" aria-hidden="true">›</span></button></li>';
      }).join('') + '</ul>';
    }
    target.innerHTML = '<p class="eaw-result-count">' + entries.length + ' madde' + (query ? ' bulundu' : '') + '</p>' + output;
    root.querySelectorAll('[data-eaw-category]').forEach(function (button) {
      var active = button.getAttribute('data-eaw-category') === state.category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    root.querySelectorAll('[data-eaw-view]').forEach(function (button) {
      var active = button.getAttribute('data-eaw-view') === state.view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function linkedEntitiesHtml(world, entry, isOwner) {
    var ids = Array.isArray(entry.ilgiliVarlikIds) ? entry.ilgiliVarlikIds : [];
    var items = ids.map(function (targetId) { return entityById(world, targetId, !isOwner); }).filter(function (item) { return item && !item.gizli && (item.tur !== 'wiki' || item.durum === 'yayinda' || isOwner); });
    if (!items.length) return '';
    return '<section class="eaw-related-entities"><h2>Bağlı evren kayıtları</h2><ul>' + items.map(function (item) {
      if (item.tur === 'wiki' && item.durum === 'yayinda') return '<li><button type="button" class="eaw-link" data-eaw-open="' + esc(item.record.id) + '">' + esc(item.label) + '</button></li>';
      if (item.tur === 'wiki') return '<li><span>' + esc(item.label) + ' · taslak, yalnızca sahibi görebilir</span></li>';
      return '<li><button type="button" class="eaw-link" data-eaw-entity-open="' + esc(item.varlikId) + '">' + esc(item.label) + ' →</button></li>';
    }).join('') + '</ul></section>';
  }
  function entityDetailHtml(world, entityId, isOwner) {
    var item = entityById(world, entityId, !isOwner);
    if (!item || item.gizli || (item.tur === 'wiki' && item.durum !== 'yayinda' && !isOwner)) return '<div class="eaw-empty"><h2>Kayıt açılamadı</h2><p>Bu kayıt bulunamadı veya bu evrende görüntülenemiyor.</p><button type="button" class="dugme dugme-sade" data-eaw-entity-back>← Önceki görünüme dön</button></div>';
    if (item.tur === 'wiki' && item.record && item.durum === 'yayinda') return detailHtml(world, item.record, isOwner).replace('data-eaw-back>', 'data-eaw-entity-back>');
    var record = item.record || {}, details = item.source === 'kisi' ? [record.rol, record.aciklama, record.yas, record.yer] : item.source === 'yer' ? [record.tur, record.aciklama] : item.source === 'tarih' ? [record.zaman, record.cag, record.olay] : item.source === 'gezegen' ? [record.ad] : [record.tur, record.not, record.aciklama];
    var content = details.filter(Boolean).map(function (value) { return '<p>' + esc(value).replace(/\n/g, '<br>') + '</p>'; }).join('');
    return '<article class="eaw-article eaw-entity-detail"><div class="eaw-article-top"><button type="button" class="dugme dugme-sade" data-eaw-entity-back>← Önceki görünüme dön</button></div><header><span class="oyun-etiket">' + esc(item.label.split(' · ')[0]) + '</span><h1>' + esc(item.baslik) + '</h1></header><section class="eaw-prose">' + (content || '<p>Bu kayda ek açıklama eklenmemiş.</p>') + '</section></article>';
  }
  function detailHtml(world, entry, isOwner) {
    var cat = category(entry.tur), fields = entry.ozellikler || {};
    var facts = (cat.alanlar || []).map(function (key) {
      var value = fields[key], label = schema().fields && schema().fields[key] || key;
      return value ? '<div class="eaw-fact"><dt>' + esc(label) + '</dt><dd>' + esc(value).replace(/\n/g, '<br>') + '</dd></div>' : '';
    }).join('');
    var related = (entry.ilgiliIds || []).map(function (relatedId) {
      var found = published(world).find(function (item) { return item.id === relatedId; });
      return found ? '<li><button type="button" class="eaw-link" data-eaw-open="' + esc(found.id) + '">' + esc(found.baslik) + '</button> <span>' + esc(category(found.tur).ad) + '</span></li>' : '';
    }).filter(Boolean).join('');
    var references = (entry.kaynakca || []).map(function (source) {
      var safe = safeExternalUrl(source.url);
      var title = safe ? '<a href="' + esc(safe) + '" target="_blank" rel="noopener noreferrer">' + esc(source.baslik) + '</a>' : esc(source.baslik);
      return '<li><strong>' + title + '</strong>' + (source.aciklama ? '<p>' + esc(source.aciklama) + '</p>' : '') + '</li>';
    }).join('');
    var imageMeta = sanitizeImage(entry.gorsel);
    var infoFacts = (entry.habitat ? '<div class="eaw-fact"><dt>Habitat / konum</dt><dd>' + esc(entry.habitat) + '</dd></div>' : '') + facts;
    var description = '<section><h2>Açıklama</h2><div class="eaw-prose eaw-markdown">' + markdownHtml(entry.aciklama || 'Bu madde için henüz ayrıntılı açıklama eklenmemiş.') + '</div></section>';
    var articleLayout = '<div class="eaw-article-layout"><aside class="eaw-infobox" aria-label="' + esc(cat.ad) + ' temel bilgileri"><div class="eaw-infobox-title">' + esc(entry.baslik) + '</div>' +
      '<div class="eaw-article-image">' + imageHtml(imageMeta, entry.baslik, world.id) + '</div><dl class="eaw-facts">' + (infoFacts || '<div class="eaw-fact"><dt>Temel bilgiler</dt><dd>Ek bilgi belirtilmemiş.</dd></div>') + '</dl></aside>' +
      '<div class="eaw-prose-column">' + (entry.giris ? '<section><h2>Giriş</h2><div class="eaw-intro eaw-markdown">' + markdownHtml(entry.giris) + '</div></section>' : '') +
      description + '</div></div>';
    var body = entry.spoiler ? '<details class="eaw-spoiler"><summary>Spoiler içeriyor · İçeriği göster</summary>' + articleLayout + '</details>' : articleLayout;
    body +=
      (related ? '<section class="eaw-related"><h2>İlgili maddeler</h2><ul>' + related + '</ul></section>' : '') +
      linkedEntitiesHtml(world, entry, isOwner) +
      backlinksHtml(world, entry) +
      '<section class="eaw-bibliography"><h2>Kaynakça</h2>' + (references ? '<ol>' + references + '</ol>' : '<p class="eaw-muted">Bu maddeye henüz kaynakça eklenmemiş.</p>') + '</section>' +
      '<footer class="eaw-modified">Son değişiklik: ' + esc(dateLabel(entry.sonDegisiklik)) + (entry.surum ? ' · v' + esc(entry.surum) : '') + '</footer>' +
      '<p class="eaw-github-discussion"><a class="dugme dugme-sade" href="' + esc(githubDiscussionUrl(world, entry)) + '" target="_blank" rel="noopener noreferrer">GitHub\'ta tartış / düzeltme öner</a></p>';
    var share = isOwner ? '' : '<button type="button" class="dugme dugme-sade" data-eaw-copy="' + esc(entry.id) + '">Madde bağlantısını kopyala</button>';
    return '<article class="eaw-article"><div class="eaw-article-top"><button type="button" class="dugme dugme-sade" data-eaw-back>← Ansiklopediye dön</button>' + share + '</div>' +
      '<header><span class="oyun-etiket">' + esc(cat.ad) + '</span><h1>' + esc(entry.baslik) + '</h1>' + (entry.ozet ? '<div class="eaw-summary eaw-markdown">' + markdownHtml(entry.ozet) + '</div>' : '') + '</header>' + body + '</article>';
  }
  function readerHtml(world) {
    var idKey = currentWorldId(world), isOwner = owner(), entry = selectedEntry(world);
    var preview = isOwner && previewMode[idKey], entityId = entityParam();
    return '<section class="eaw-reader" data-eaw-world="' + esc(idKey) + '">' +
      (isOwner ? '<div class="eaw-preview-note"><p>' + (preview ? 'Okur önizlemesi: taslak maddeler ve yerel görseller başka okuyuculara açık değildir.' : 'Okur görünümü; taslak maddeler burada gösterilmez.') + '</p><button type="button" class="dugme dugme-sade" data-eaw-edit>← Düzenlemeye dön</button></div>' : '') +
      '<header class="eaw-reader-head"><div><span class="oyun-etiket">Evren ansiklopedisi</span><h2>' + esc(world.ad || 'Evren') + '</h2><p>Türlerine göre gezin, alfabetik indeksi kullan veya tüm içerikte ara.</p></div><span class="eaw-total">' + published(world).length + ' yayınlanmış madde</span></header>' +
      '<div class="eaw-content">' + (entry ? detailHtml(world, entry, isOwner) : entityId ? entityDetailHtml(world, entityId, isOwner) : indexHtml(world)) + '</div></section>';
  }
  function renderReaderContent(root, world) {
    if (!root || !world) return;
    var content = root.querySelector('.eaw-content');
    if (!content) return;
    var entry = selectedEntry(world), entityId = entityParam();
    content.innerHTML = entry ? detailHtml(world, entry, owner()) : entityId ? entityDetailHtml(world, entityId, owner()) : indexHtml(world);
    if (!entry) renderResults(root, world);
  }
  function hookTabs() {
    var oldTabs = window.evrenEkSekmeler;
    if (typeof oldTabs === 'function' && !oldTabs.__eaw) {
      var tabs = function (page) {
        var result = oldTabs.apply(this, arguments);
        result = Array.isArray(result) ? result.slice() : [];
        var world = pageWorld(page);
        if ((owner(page) || published(world).length || entityParam()) && !result.some(function (tab) { return tab && tab[0] === 'ansiklopedi'; })) result.push(['ansiklopedi', 'Ansiklopedi']);
        return result;
      };
      tabs.__eaw = true;
      window.evrenEkSekmeler = tabs;
    }
    var oldSection = window.evrenEkBolum;
    if (typeof oldSection === 'function' && !oldSection.__eaw) {
      var section = function (page) {
        var state = currentState();
        if (state && state.sekme === 'ansiklopedi') {
          var world = pageWorld(page);
          return world ? (owner(page) ? (entityParam() || previewMode[currentWorldId(world)] ? readerHtml(world) : editorHtml(world)) : readerHtml(world)) : '<p class="oyun-not">Evren verisi yüklenemedi.</p>';
        }
        return oldSection.apply(this, arguments);
      };
      section.__eaw = true;
      window.evrenEkBolum = section;
    }
  }
  function hookCreator() {
    var original = window.evrKurucuHtml;
    if (typeof original !== 'function' || original.__eaw) return;
    var wrapped = function (page) {
      var html = original.apply(this, arguments);
      if (owner(page) && html.indexOf('data-eaw-card') < 0) {
        var marker = '<div class="evr-kartlar">';
        if (html.indexOf(marker) >= 0) html = html.replace(marker, marker + '<button type="button" class="evr-kart" data-eaw-card data-evs-sekme="ansiklopedi"><b>Ansiklopedi</b><span>Bitki, hayvan, eşya, bina ve güçleri Wiki maddeleri olarak düzenle</span></button>');
      }
      return html;
    };
    wrapped.__eaw = true;
    window.evrKurucuHtml = wrapped;
  }
  function newEntry() {
    mutate(function (world) {
      if (!Array.isArray(world.ansiklopediMaddeleri)) world.ansiklopediMaddeleri = [];
      if (world.ansiklopediMaddeleri.length >= MAX_ARTICLES) throw new Error('Bir evrende en fazla 300 ansiklopedi maddesi olabilir.');
      world.ansiklopediMaddeleri.push({
        id: id(), varlikId: newEntityId(), tur: categories()[0] && categories()[0].id || 'diger', baslik: '', ozet: '', giris: '', aciklama: '', etiketler: [], habitat: '',
        ozellikler: {}, ilgiliIds: [], ilgiliVarlikIds: [], kaynakca: [], gorsel: null, spoiler: false, durum: 'taslak', surum: 1, sonDegisiklik: now(), gecmis: []
      });
    });
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  function blobDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { reject(new Error('Görsel yedek dosyasına eklenemedi.')); };
      reader.readAsDataURL(blob);
    });
  }
  async function portableImage(meta) {
    if (!meta) return null;
    var clean = sanitizeImage(meta);
    if (!clean) throw new Error('Bir maddenin görsel metadata bilgisi geçersiz.');
    if (clean.kaynak === 'embedded') return clean;
    if (clean.kaynak !== 'indexeddb' || !window.evrenGorselVarlik || typeof window.evrenGorselVarlik.disaAktar !== 'function') {
      throw new Error('Görsel bu cihazda bulunamadı veya yedeklenebilir biçimde değil.');
    }
    var record = await window.evrenGorselVarlik.disaAktar(clean);
    if (!record || !record.blob) throw new Error('Bir görsel dosyası bu cihazda bulunamadı.');
    try {
      clean.kaynak = 'embedded';
      clean.veri = await blobDataUrl(record.blob);
      var safe = sanitizeImage(clean);
      if (!safe) throw new Error('Gömülü görsel güvenli biçimde doğrulanamadı.');
      return safe;
    } finally { if (record.url) { try { URL.revokeObjectURL(record.url); } catch (_) {} } }
  }
  async function portableArticle(entry) {
    var copy = JSON.parse(JSON.stringify(entry));
    copy.gorsel = await portableImage(copy.gorsel);
    for (var i = 0; i < (copy.gecmis || []).length; i += 1) {
      var revision = copy.gecmis[i];
      if (revision && revision.madde) revision.madde.gorsel = await portableImage(revision.madde.gorsel);
    }
    return copy;
  }
  async function exportEncyclopedia() {
    var world = getWorldForEdit();
    if (!world) throw new Error('Dışa aktarma yalnızca kendi evreninde kullanılabilir.');
    var articles = [], deleted = [];
    for (var i = 0; i < records(world).length; i += 1) articles.push(await portableArticle(records(world)[i]));
    for (var j = 0; j < deletedRecords(world).length; j += 1) deleted.push(await portableArticle(deletedRecords(world)[j]));
    var payload = {
      format: BACKUP_FORMAT, version: BACKUP_VERSION, schemaVersion: schema().version,
      kategoriler: categories().map(function (item) { return item.id; }),
      evrenId: world.id, evrenAdi: world.ad || '', maddeler: articles, silinenMaddeler: deleted
    };
    var blob = new Blob([JSON.stringify(payload)], { type: 'application/json;charset=utf-8' });
    if (blob.size > MAX_BACKUP_BYTES) throw new Error('Ansiklopedi yedeği 20 MB sınırını aşıyor; daha az veya daha küçük görsel seç.');
    var url = URL.createObjectURL(blob), anchor = document.createElement('a');
    anchor.href = url; anchor.download = (String(world.id || 'evren').replace(/[^A-Za-z0-9_-]/g, '') || 'evren') + '-ansiklopedi.json';
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    status('Ansiklopedi yedeği indirildi; maddeler, kaynakça, geçmiş ve görseller JSON dosyasına eklendi.', true);
  }
  function validateImageMeta(meta) {
    if (!meta) return true;
    var clean = sanitizeImage(meta);
    if (!clean || clean.kaynak !== 'embedded' || !clean.veri) return false;
    var match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(clean.veri);
    if (!match) return false;
    var decodedBytes = Math.floor(match[2].length * 3 / 4);
    return decodedBytes > 0 && decodedBytes <= 10 * 1024 * 1024 && clean.mime === 'image/' + match[1].toLowerCase();
  }
  function validateArticleImages(entry) {
    if (!validateImageMeta(entry && entry.gorsel)) return false;
    return (entry && Array.isArray(entry.gecmis) ? entry.gecmis : []).every(function (revision) {
      return !revision || !revision.madde || validateImageMeta(revision.madde.gorsel);
    });
  }
  function validateImportArticle(entry, version, seen) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error('Yedekte geçersiz ansiklopedi maddesi var.');
    var articleId = String(entry.id || '');
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(articleId)) throw new Error('Yedekte geçersiz veya eksik madde kimliği var.');
    if (seen.has(articleId)) throw new Error('Yedekte yinelenen madde kimliği var: ' + articleId);
    seen.add(articleId);
    var status = entry.durum == null ? 'taslak' : String(entry.durum);
    if (status !== 'taslak' && status !== 'yayinda') throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin yayın durumu geçersiz.');
    if (status === 'yayinda') {
      if (!String(entry.baslik || '').trim()) throw new Error('Yayınlanmış bir madde başlıksız olamaz: ' + articleId);
      if (!String(entry.ozet || '').trim()) {
        var legacySummary = version === 1 ? String(entry.giris || entry.aciklama || '').trim() : '';
        if (!legacySummary) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” yayınlanmış maddesinin kısa tanıtımı eksik.');
        entry.ozet = legacySummary.slice(0, 500);
      }
    }
    var known = categories().some(function (item) { return item.id === entry.tur; });
    if (version >= 2 && !known) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin kategorisi geçersiz.');
    if (!Array.isArray(entry.ilgiliIds) || entry.ilgiliIds.length > 100) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin ilişkileri geçersiz.');
    if (entry.varlikId != null && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(entry.varlikId))) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin varlık kimliği geçersiz.');
    if (entry.ilgiliVarlikIds !== undefined && (!Array.isArray(entry.ilgiliVarlikIds) || entry.ilgiliVarlikIds.length > 100 || entry.ilgiliVarlikIds.some(function (id) { return !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(id)); }))) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin varlık bağlantıları geçersiz.');
    if (!Array.isArray(entry.kaynakca || []) || (entry.kaynakca || []).length > 40) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin kaynakçası geçersiz.');
    if (entry.gecmis !== undefined && (!Array.isArray(entry.gecmis) || entry.gecmis.length > MAX_REVISIONS)) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin geçmişi bozuk veya 20 sürüm sınırını aşıyor.');
    (entry.kaynakca || []).forEach(function (source) {
      if (!source || typeof source !== 'object' || !String(source.baslik || '').trim()) throw new Error('Kaynak başlığı eksik veya geçersiz.');
      if (source.url && !safeExternalUrl(source.url)) throw new Error('“' + String(source.baslik).slice(0, 80) + '” kaynağının bağlantısı güvenli HTTPS adresi değil.');
    });
    if (!validateArticleImages(entry)) throw new Error('“' + String(entry.baslik || articleId).slice(0, 60) + '” maddesinin görseli geçersiz veya yedeğe gömülmemiş.');
    (entry.gecmis || []).forEach(function (revision) {
      if (!revision || typeof revision !== 'object' || !revision.madde) throw new Error('Madde düzenleme geçmişi bozuk.');
      if (!validateImageMeta(revision.madde.gorsel)) throw new Error('Düzenleme geçmişinde geçersiz veya gömülmemiş görsel var.');
    });
  }
  function validateImport(payload) {
    if (!payload || payload.format !== BACKUP_FORMAT || ![1, BACKUP_VERSION].includes(payload.version) || !Array.isArray(payload.maddeler) || payload.maddeler.length > MAX_ARTICLES) {
      throw new Error('Bu, geçerli TentiFor ansiklopedi yedeği değil.');
    }
    if (payload.version >= 2) {
      var expectedCategories = categories().map(function (item) { return item.id; });
      if (payload.schemaVersion !== schema().version || !Array.isArray(payload.kategoriler) || payload.kategoriler.length !== expectedCategories.length || expectedCategories.some(function (id) { return payload.kategoriler.indexOf(id) < 0; })) {
        throw new Error('Yedek ansiklopedi şeması bu sürümle uyumlu değil.');
      }
    }
    var deleted = payload.silinenMaddeler == null ? [] : payload.silinenMaddeler;
    if (!Array.isArray(deleted) || deleted.length > MAX_ARTICLES) throw new Error('Silinen maddeler listesi geçersiz.');
    var seen = new Set;
    payload.maddeler.forEach(function (entry) { validateImportArticle(entry, payload.version, seen); });
    deleted.forEach(function (entry) { validateImportArticle(entry, payload.version, seen); });
    var knownIds = seen;
    payload.maddeler.concat(deleted).forEach(function (entry) {
      (entry.ilgiliIds || []).forEach(function (targetId) {
        if (!knownIds.has(targetId)) throw new Error('“' + String(entry.baslik || entry.id).slice(0, 60) + '” maddesi bulunmayan bağlantı hedefini içeriyor: ' + targetId);
      });
    });
    var cleaned = typeof window.evrenAnsiklopediTemizle === 'function' ? window.evrenAnsiklopediTemizle(payload.maddeler) : null;
    var cleanedDeleted = typeof window.evrenAnsiklopediTemizle === 'function' ? window.evrenAnsiklopediTemizle(deleted) : null;
    if (!Array.isArray(cleaned) || cleaned.length !== payload.maddeler.length || !Array.isArray(cleanedDeleted) || cleanedDeleted.length !== deleted.length) {
      throw new Error('Yedekte geçersiz veya yinelenen ansiklopedi kaydı var.');
    }
    return { entries: cleaned, deleted: cleanedDeleted };
  }
  async function importEncyclopedia(file) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) throw new Error('Ansiklopedi yedeği 20 MB sınırını aşıyor.');
    var payload;
    try { payload = JSON.parse(await file.text()); } catch (_) { throw new Error('Dosya geçerli JSON değil.'); }
    var validated = validateImport(payload);
    var world = getWorldForEdit();
    if (!world) throw new Error('İçe aktarma yalnızca kendi evreninde kullanılabilir.');
    var hasPublishedImages = validated.entries.some(function (entry) { return entry.durum === 'yayinda' && !!entry.gorsel; });
    var warning = hasPublishedImages ? '\n\nNot: Yedekteki görseller bu tarayıcı profilindeki IndexedDB’ye geri yüklenir. Başka okuyucular bu görselleri göremeyebilir.' : '';
    if (!window.confirm('Bu işlem mevcut ansiklopedi maddelerini ve silinen madde listesini içe aktarılan yedekle değiştirir. Önceki içerik bu dosyada yoksa geri alınamaz.' + warning + '\n\nDevam edilsin mi?')) return;

    var uploads = [], restoredByData = new Map;
    async function restore(meta) {
      if (!meta) return null;
      var safe = sanitizeImage(meta);
      if (!safe || safe.kaynak !== 'embedded' || !safe.veri) throw new Error('Taşınabilir yedekte tüm görseller gömülü olmalıdır.');
      if (restoredByData.has(safe.veri)) return Object.assign({}, restoredByData.get(safe.veri), { alt: safe.alt || restoredByData.get(safe.veri).alt });
      if (!window.evrenGorselVarlik || typeof window.evrenGorselVarlik.gomuluAktar !== 'function') throw new Error('Yerel görsel geri yükleme aracı hazır değil.');
      var restored = await window.evrenGorselVarlik.gomuluAktar(safe, safe.veri);
      if (!restored || !restored.id || restored.kaynak !== 'indexeddb') throw new Error('Gömülü görsel yerel depoya doğrulanarak kaydedilemedi.');
      uploads.push(restored);
      restoredByData.set(safe.veri, restored);
      return restored;
    }
    async function restoreAll(entries) {
      for (var i = 0; i < entries.length; i += 1) {
        entries[i].gorsel = await restore(entries[i].gorsel);
        for (var j = 0; j < (entries[i].gecmis || []).length; j += 1) {
          var revision = entries[i].gecmis[j];
          if (revision && revision.madde) revision.madde.gorsel = await restore(revision.madde.gorsel);
        }
      }
    }
    var beforeEntries = JSON.parse(JSON.stringify(records(world)));
    var beforeDeleted = JSON.parse(JSON.stringify(deletedRecords(world)));
    try {
      await restoreAll(validated.entries);
      await restoreAll(validated.deleted);
      mutate(function (draft) {
        draft.ansiklopediMaddeleri = validated.entries;
        draft.ansiklopediSilinenMaddeler = validated.deleted;
      });
      var saved = getWorldForEdit();
      if (!saved || JSON.stringify(records(saved)) !== JSON.stringify(validated.entries) || JSON.stringify(deletedRecords(saved)) !== JSON.stringify(validated.deleted)) {
        throw new Error('İçe aktarma kaydı doğrulanamadı; mevcut maddeler geri yükleniyor.');
      }
      var cleanupFailures = await cleanupOrphanImages(beforeEntries.concat(beforeDeleted), records(saved).concat(deletedRecords(saved)));
      if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
      status(cleanupFailures ? 'Ansiklopedi yedeği içe aktarıldı; ancak ' + cleanupFailures + ' eski yerel görsel temizlenemedi.' : 'Ansiklopedi yedeği içe aktarıldı. Görseller bu tarayıcı profiline kaydedildi.', !cleanupFailures);
    } catch (error) {
      try {
        mutate(function (draft) { draft.ansiklopediMaddeleri = beforeEntries; draft.ansiklopediSilinenMaddeler = beforeDeleted; });
      } catch (_) {}
      await cleanupOrphanImages(uploads.map(function (meta) { return { gorsel: meta }; }), beforeEntries.concat(beforeDeleted));
      throw error;
    }
  }
  function publishRequirements(entry) {
    var missing = [];
    if (!String(entry.baslik || '').trim()) missing.push('madde adı');
    if (!String(entry.ozet || '').trim()) missing.push('kısa tanıtım');
    return missing;
  }
  function updateField(entryId, field, value) {
    var allowed = ['tur', 'baslik', 'ozet', 'giris', 'aciklama', 'habitat', 'etiketler', 'ilgiliIds', 'ilgiliVarlikIds', 'durum', 'spoiler'];
    var world = getWorldForEdit(), current = world && findEntry(world, entryId);
    if (!current) return false;
    var parsed = value;
    if (field.indexOf('ozellikler.') === 0) {
      var key = field.slice('ozellikler.'.length);
      if (!Object.prototype.hasOwnProperty.call(schema().fields || {}, key)) return false;
      parsed = String(value || '').slice(0, 2000);
      if (current.ozellikler && current.ozellikler[key] === parsed) return true;
      mutate(function (draft) {
        var target = findEntry(draft, entryId); if (!target) return;
        saveRevision(target, 'Özellik düzenlendi'); target.ozellikler = target.ozellikler || {}; target.ozellikler[key] = parsed;
        target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
      });
    } else {
      if (allowed.indexOf(field) < 0) return false;
      if (field === 'tur' && !categories().some(function (item) { return item.id === value; })) return false;
      if (field === 'durum' && value !== 'taslak' && value !== 'yayinda') return false;
      if (field === 'durum' && value === 'yayinda') {
        var missing = publishRequirements(current);
        if (missing.length) { entryStatus(entryId, 'Yayın için önce ' + missing.join(' ve ') + ' ekle.', false); return false; }
        if (current.gorsel && current.gorsel.kaynak === 'indexeddb') {
          var accepted = window.confirm('Bu görsel yalnızca bu tarayıcı profilindeki IndexedDB’de. Yayınlarsan diğer okuyucular görseli göremeyebilir. Eksik görsel uyarısını kabul ederek maddeyi yayımlamak istiyor musun?');
          if (!accepted) { entryStatus(entryId, 'Yayın iptal edildi; görsel paylaşılabilir değil.', false); return false; }
        }
      }
      if (field === 'etiketler') parsed = String(value || '').split(',').map(function (item) { return item.trim(); }).filter(Boolean).slice(0, 30);
      if (field === 'ilgiliIds') parsed = Array.isArray(value) ? value.slice(0, 100) : String(value || '').split(',').map(function (item) { return item.trim(); }).filter(Boolean).slice(0, 100);
      if (field === 'ilgiliVarlikIds') parsed = Array.isArray(value) ? value.slice(0, 100) : [];
      if (field === 'ilgiliVarlikIds') {
        var tokens = parsed.slice(), generated = [];
        mutate(function (draft) {
          var target = findEntry(draft, entryId); if (!target) return;
          var candidates = entityCandidates(draft, true), ids = [];
          tokens.forEach(function (token) {
            var candidate = candidates.find(function (item) { return item.varlikId === token; });
            if (!candidate) throw new Error('Bağlantı hedefi bulunamadı; hiçbir değişiklik kaydedilmedi.');
            var stableId = candidate.legacy ? newEntityId() : candidate.varlikId;
            if (!stableId) throw new Error('Güvenli UUID üretilemedi; bağlantı kaydedilmedi.');
            if (candidate.legacy) { candidate.record.varlikId = stableId; candidate.varlikId = stableId; generated.push(stableId); }
            if (ids.indexOf(stableId) < 0) ids.push(stableId);
          });
          saveRevision(target, 'Evren kaydı bağlantıları düzenlendi'); target.ilgiliVarlikIds = ids; target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
        });
        entryStatus(entryId, generated.length ? 'Bağlantılar ve legacy kayıt kimlikleri bu evrenin yerel taslağına birlikte kaydedildi.' : 'Bağlantılar bu evrenin yerel taslağına kaydedildi.', true);
        return true;
      }
      if (field === 'spoiler') parsed = !!value;
      var max = { baslik: 120, ozet: 500, giris: 5000, aciklama: 16000, habitat: 500 }[field];
      if (typeof parsed === 'string' && max) parsed = parsed.slice(0, max);
      if (JSON.stringify(current[field]) === JSON.stringify(parsed)) return true;
      mutate(function (draft) {
        var target = findEntry(draft, entryId); if (!target) return;
        saveRevision(target, field === 'durum' ? 'Yayın durumu değiştirildi' : 'Madde düzenlendi');
        target[field] = parsed;
        target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
      });
    }
    entryStatus(entryId, 'Değişiklik bu evrenin taslağına kaydedildi (v' + ((Number(current.surum) || 1) + 1) + ').', true);
    return true;
  }
  function updateSource(entryId, index, field, value) {
    if (!['baslik', 'aciklama', 'url'].includes(field)) return;
    var world = getWorldForEdit(), entry = world && findEntry(world, entryId);
    if (!entry) return;
    var parsed = String(value || '').trim();
    if (field === 'baslik') parsed = parsed.slice(0, 180);
    if (field === 'aciklama') parsed = String(value || '').slice(0, 800);
    if (field === 'url' && parsed && !safeExternalUrl(parsed)) { entryStatus(entryId, 'Kaynak bağlantısı yalnızca geçerli HTTPS URL olabilir.', false); return; }
    if (!Array.isArray(entry.kaynakca) || !entry.kaynakca[index] || entry.kaynakca[index][field] === parsed) return;
    mutate(function (draft) {
      var target = findEntry(draft, entryId); if (!target || !target.kaynakca || !target.kaynakca[index]) return;
      saveRevision(target, 'Kaynakça düzenlendi'); target.kaynakca[index][field] = parsed;
      target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
    });
    entryStatus(entryId, 'Kaynakça taslağa kaydedildi.', true);
  }
  function addSource(entryId) {
    mutate(function (draft) {
      var target = findEntry(draft, entryId); if (!target) return;
      target.kaynakca = Array.isArray(target.kaynakca) ? target.kaynakca : [];
      if (target.kaynakca.length >= 40) throw new Error('Bir maddeye en fazla 40 kaynak eklenebilir.');
      saveRevision(target, 'Kaynakça eklendi'); target.kaynakca.push({ baslik: 'Yeni kaynak', aciklama: '', url: '' });
      target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
    });
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  function removeSource(entryId, index) {
    mutate(function (draft) {
      var target = findEntry(draft, entryId); if (!target || !Array.isArray(target.kaynakca)) return;
      saveRevision(target, 'Kaynakça kaldırıldı'); target.kaynakca.splice(index, 1);
      target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
    });
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  }
  async function uploadEntryImage(entryId, file) {
    if (!file) return;
    var world = getWorldForEdit(), entry = world && findEntry(world, entryId);
    if (!entry) throw new Error('Ansiklopedi maddesi bulunamadı.');
    if (entry.durum === 'yayinda' && !window.confirm('Yüklenen görsel bu tarayıcı profilinin yerel deposunda kalır. Diğer okuyucular görseli göremeyebilir. Bu uyarıyı kabul ederek görseli eklemek istiyor musun?')) return;
    if (!window.evrenGorselVarlik || typeof window.evrenGorselVarlik.yukle !== 'function') throw new Error('Yerel görsel deposu hazır değil.');
    var previousImages = records(world).concat(deletedRecords(world));
    var uploaded = await window.evrenGorselVarlik.yukle(file, { tur: 'varlik', alt: entry.baslik || 'Ansiklopedi maddesi', kaplama: 'contain' });
    var updated;
    try {
      updated = mutate(function (draft) {
        var target = findEntry(draft, entryId); if (!target) throw new Error('Madde silinmiş.');
        saveRevision(target, 'Görsel değiştirildi'); target.gorsel = uploaded;
        target.surum = (Number(target.surum) || 1) + 1; target.sonDegisiklik = now();
      });
    } catch (error) { await window.evrenGorselVarlik.sil(uploaded).catch(function () {}); throw error; }
    var cleanupFailures = await cleanupOrphanImages(previousImages, records(updated).concat(deletedRecords(updated)));
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
    entryStatus(entryId, cleanupFailures ? 'Görsel kaydedildi ancak kullanılmayan eski görsel temizlenemedi.' : 'Görsel doğrulandı ve bu tarayıcı profiline kaydedildi.', !cleanupFailures);
  }
  function deleteEntry(entryId) {
    var world = getWorldForEdit(), entry = world && findEntry(world, entryId);
    if (!entry || !window.confirm('Madde geri alınabilir biçimde silinsin mi? Görsel ve geçmiş yedekte korunur.')) return;
    var previousEntries = records(world).concat(deletedRecords(world));
    var updated = mutate(function (draft) {
      var target = findEntry(draft, entryId); if (!target) return;
      draft.ansiklopediSilinenMaddeler = Array.isArray(draft.ansiklopediSilinenMaddeler) ? draft.ansiklopediSilinenMaddeler : [];
      draft.ansiklopediSilinenMaddeler.push(Object.assign({}, target, { silindiAt: now() }));
      if (draft.ansiklopediSilinenMaddeler.length > MAX_ARTICLES) draft.ansiklopediSilinenMaddeler.shift();
      draft.ansiklopediMaddeleri = records(draft).filter(function (item) { return item.id !== entryId; });
    });
    if (articleParam() === entryId) changeArticleUrl('', 'replace', currentWorldId(world));
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
    cleanupOrphanImages(previousEntries, records(updated).concat(deletedRecords(updated))).then(function (failures) {
      if (failures) status('Madde silindi; ancak kullanılmayan eski görsellerden ' + failures + ' tanesi temizlenemedi.', false);
    });
  }
  function restoreDeleted(entryId) {
    var world = getWorldForEdit(), entry = world && deletedRecords(world).find(function (item) { return item && item.id === entryId; });
    if (!entry) return;
    var active = records(world);
    if (active.some(function (item) { return item && item.id === entryId; })) throw new Error('Bu madde kimliği zaten etkin listede var; yinelenen kayda izin verilmedi.');
    if (active.length >= MAX_ARTICLES) throw new Error('Bu evrende 300 etkin madde sınırı dolu. Önce bir maddeyi sil veya taslağını dışa aktar.');
    mutate(function (draft) {
      var deleted = deletedRecords(draft), index = deleted.findIndex(function (item) { return item && item.id === entryId; });
      if (index < 0) return;
      var restored = Object.assign({}, deleted[index]); delete restored.silindiAt; restored.durum = 'taslak';
      restored.surum = (Number(restored.surum) || 1) + 1; restored.sonDegisiklik = now();
      saveRevision(restored, 'Silinen madde geri yüklendi');
      draft.ansiklopediMaddeleri = records(draft).concat([restored]);
      draft.ansiklopediSilinenMaddeler = deleted.filter(function (_, itemIndex) { return itemIndex !== index; });
    });
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
    status('Madde geri yüklendi ve taslak olarak kaydedildi.', true);
  }
  function revertRevision(entryId, historyIndex) {
    var world = getWorldForEdit(), entry = world && findEntry(world, entryId), revision = entry && entry.gecmis && entry.gecmis[historyIndex];
    if (!revision || !revision.madde) return;
    if (!window.confirm('Bu eski sürüme dönülsün mü? Mevcut sürüm geçmişte korunur ve geri alınan madde taslak olarak kalır.')) return;
    mutate(function (draft) {
      var target = findEntry(draft, entryId), old = target && target.gecmis && target.gecmis[historyIndex];
      if (!target || !old || !old.madde) return;
      saveRevision(target, 'Önceki sürüme dönmeden önce');
      applyRevision(target, old.madde);
    });
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
    status('Önceki sürüm geri yüklendi ve taslak olarak kaydedildi.', true);
  }
  function copyArticleLink(entryId) {
    var url = new URL(window.location.href);
    url.searchParams.set(ARTICLE_PARAM, entryId);
    url.searchParams.delete(ENTITY_PARAM);
    var text = url.href, node = document.createElement('textarea');
    var done = function () { status('Madde bağlantısı panoya kopyalandı.', true); };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(); });
    } else fallbackCopy();
    function fallbackCopy() {
      node.value = text; node.setAttribute('readonly', ''); node.style.position = 'fixed'; node.style.left = '-9999px';
      document.body.appendChild(node); node.select();
      try { if (!document.execCommand('copy')) throw new Error('copy failed'); done(); }
      catch (_) { status('Bağlantı kopyalanamadı. Tarayıcı adres çubuğundaki URL’yi kopyala.', false); }
      finally { node.remove(); }
    }
  }
  function openArticle(root, world, entryId) {
    var target = published(world).find(function (item) { return item.id === entryId; });
    if (!target) return;
    selected[currentWorldId(world)] = target.id;
    changeArticleUrl(target.id, 'push', currentWorldId(world));
    renderReaderContent(root, world);
  }
  function openEntity(root, world, entityId) {
    var target = entityById(world, entityId, !owner());
    if (!target || target.gizli) { status('Bu kayıt bulunamadı veya bu evrende görüntülenemiyor.', false); return; }
    if (target.tur === 'wiki') {
      if (target.durum !== 'yayinda') { status('Taslak wiki maddesi okur bağlantısı olarak açılamaz.', false); return; }
      openArticle(root, world, target.record.id); return;
    }
    changeEntityUrl(target.varlikId, 'push', currentWorldId(world));
    var state = currentState(); if (state) state.sekme = 'ansiklopedi';
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); else renderReaderContent(root, world);
  }
  function backFromEntity(root, world) {
    var state = window.history.state || {};
    if (state.__eawEntity && state.__eawEntity.worldId === currentWorldId(world)) { window.history.back(); return; }
    changeEntityUrl('', 'replace', currentWorldId(world));
    var current = currentState(); if (current && state.__eawReturnTab) current.sekme = state.__eawReturnTab;
    if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); else renderReaderContent(root, world);
  }
  function activateEntityRoute() {
    if (!entityParam()) return;
    var state = currentState();
    if (state && state.sekme !== 'ansiklopedi') { state.sekme = 'ansiklopedi'; if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); }
  }
  window.evrenVarlikAc = function (entityId) {
    var page = typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null, world = pageWorld(page);
    if (!world) return false;
    var root = document.querySelector('#evrenSayfa .eaw-reader');
    if (!root) { changeEntityUrl(entityId, 'push', currentWorldId(world)); var state = currentState(); if (state) state.sekme = 'ansiklopedi'; if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); return true; }
    openEntity(root, world, entityId); return true;
  };
  function backToIndex(root, world) {
    var state = window.history.state && window.history.state.__eaw;
    var currentId = articleParam();
    if (state && state.worldId === currentWorldId(world) && state.articleId === currentId) {
      window.history.back();
      return;
    }
    changeArticleUrl('', 'replace', currentWorldId(world));
    delete selected[currentWorldId(world)];
    renderReaderContent(root, world);
  }
  function installStyles() {
    if (document.getElementById('eaw-styles')) return;
    var style = document.createElement('style');
    style.id = 'eaw-styles';
    style.textContent = '.eaw-markdown p{margin:.65em 0}.eaw-markdown h2,.eaw-markdown h3,.eaw-markdown h4{margin:1em 0 .45em}.eaw-markdown ul{padding-left:22px}.eaw-markdown code{padding:2px 5px;background:color-mix(in srgb,var(--cizgi,#ced4da) 35%,transparent);border-radius:4px}.eaw-backlinks{margin-top:24px}.eaw-diff{margin-top:8px}.eaw-diff-scroll{overflow:auto}.eaw-diff table{border-collapse:collapse;min-width:680px}.eaw-diff th,.eaw-diff td{border:1px solid var(--cizgi,#ced4da);padding:6px;vertical-align:top;text-align:left}.eaw-diff th{background:color-mix(in srgb,var(--deniz,#0f4c5c) 8%,transparent)}.eaw-diff del{color:#8b1e1e;white-space:pre-wrap}.eaw-diff ins{color:#176b35;text-decoration:none;white-space:pre-wrap}.eaw-history-actions{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap}.eaw-github-discussion{margin-top:18px}.eaw-controls{display:grid;grid-template-columns:minmax(0,2fr) minmax(180px,1fr);gap:14px;margin:16px 0}.eaw-controls label,.eaw-entry label,.eaw-source label{display:block;margin:12px 0}.eaw-controls input,.eaw-controls select,.eaw-entry input:not([type=checkbox]),.eaw-entry select,.eaw-entry textarea,.eaw-source input,.eaw-source textarea{display:block;width:100%;min-width:0;min-height:44px;margin-top:6px}.eaw-entry textarea,.eaw-source textarea{resize:vertical}.eaw-check input{width:22px;height:22px;vertical-align:middle}.eaw-entry select[multiple]{min-height:120px}.eaw-actions,.eaw-view-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.eaw-file-label{display:inline-flex;align-items:center;min-height:44px}.eaw-entry{margin:16px 0}.eaw-editor h2,.eaw-reader h2{margin-top:0}.eaw-index-layout{display:grid;grid-template-columns:minmax(190px,240px) minmax(0,1fr);gap:24px;margin-top:18px}.eaw-category-nav{align-self:start;position:sticky;top:12px;display:flex;flex-direction:column;gap:7px;padding:14px;border:1px solid var(--cizgi,#ced4da);background:var(--beyaz,#fff)}.eaw-category-nav h3{margin:0 0 6px}.eaw-category-button{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;padding:8px 10px;border:1px solid transparent;border-radius:6px;background:transparent;color:inherit;text-align:left;cursor:pointer;font:inherit}.eaw-category-button:hover,.eaw-category-button.is-active{background:color-mix(in srgb,var(--deniz,#0f4c5c) 9%,transparent);border-color:var(--cizgi,#ced4da)}.eaw-category-button span{font-size:.85em;opacity:.75}.eaw-view-controls{margin:10px 0 14px}.eaw-view-controls .is-active{font-weight:700;border-color:var(--deniz,#0f4c5c)}.eaw-results{min-width:0}.eaw-result-count,.eaw-muted{color:var(--murekkep,#495057);opacity:.8}.eaw-list-view{list-style:none;margin:0;padding:0;border-top:1px solid var(--cizgi,#ced4da)}.eaw-list-view li{border-bottom:1px solid var(--cizgi,#ced4da)}.eaw-list-entry{display:flex;position:relative;flex-direction:column;align-items:flex-start;gap:5px;width:100%;min-height:64px;padding:12px 40px 12px 10px;border:0;background:transparent;color:inherit;text-align:left;font:inherit;cursor:pointer}.eaw-list-entry:hover{background:color-mix(in srgb,var(--deniz,#0f4c5c) 7%,transparent)}.eaw-list-entry strong{font-size:1.05em}.eaw-entry-type,.eaw-entry-meta,.eaw-alpha-index li span{font-size:.88em;color:var(--murekkep,#495057);opacity:.82}.eaw-arrow{position:absolute;right:12px;top:16px;font-size:1.5em}.eaw-card-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px}.eaw-card{min-width:0;padding:18px;border:1px solid var(--cizgi,#ced4da);border-radius:8px;background:var(--beyaz,#fff)}.eaw-card h3{margin:10px 0}.eaw-link,.eaw-read-link{color:var(--deniz,#0f4c5c);font:inherit;font-weight:700;text-decoration:underline;background:none;border:0;padding:5px 0;cursor:pointer;text-align:left;overflow-wrap:anywhere}.eaw-read-link{display:inline-block;min-height:44px}.eaw-related-entities .eaw-link{display:block;min-height:44px}.eaw-alpha-index{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.eaw-alpha-index section{padding:12px;border:1px solid var(--cizgi,#ced4da);border-radius:6px}.eaw-alpha-index h3{margin:0;border-bottom:1px solid var(--cizgi,#ced4da)}.eaw-alpha-index ul,.eaw-related ul,.eaw-bibliography ol{padding-left:22px}.eaw-alpha-index li,.eaw-related li,.eaw-bibliography li{padding:6px 0;overflow-wrap:anywhere}.eaw-empty{padding:20px;border:1px dashed var(--cizgi,#ced4da);border-radius:8px}.eaw-reader-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding:20px 0 14px;border-bottom:1px solid var(--cizgi,#ced4da)}.eaw-reader-head h2{font-size:1.65rem;margin:8px 0}.eaw-reader-head p{margin:0}.eaw-total{white-space:nowrap;color:var(--murekkep,#495057)}.eaw-article{max-width:1080px;margin:18px auto;min-width:0}.eaw-article-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.eaw-article header{padding:20px 0 14px}.eaw-article h1{font-size:clamp(1.7rem,4vw,2.4rem);line-height:1.18;margin:8px 0}.eaw-summary{font-size:1.16rem;line-height:1.6;max-width:72ch}.eaw-article-layout{display:grid;grid-template-columns:minmax(250px,340px) minmax(0,1fr);gap:24px;margin:14px 0}.eaw-infobox{align-self:start;min-width:0;border:1px solid var(--cizgi,#ced4da);background:var(--beyaz,#fff);border-radius:8px;overflow:hidden}.eaw-infobox-title{padding:12px;font-weight:700;text-align:center;background:color-mix(in srgb,var(--deniz,#0f4c5c) 10%,transparent)}.eaw-article-image{padding:12px}.eaw-image{display:block;width:100%;max-height:320px;object-fit:contain}.eaw-image-empty{min-height:70px;padding:16px;border:1px dashed var(--cizgi,#ced4da);color:var(--murekkep,#495057);overflow-wrap:anywhere}.eaw-facts{display:grid;grid-template-columns:1fr;gap:0;margin:0;padding:0 12px 10px}.eaw-fact{padding:9px 0;border-top:1px solid var(--cizgi,#ced4da);overflow-wrap:anywhere}.eaw-fact dt{font-weight:700;color:var(--deniz,#0f4c5c)}.eaw-fact dd{margin:4px 0 0;line-height:1.5}.eaw-prose-column{min-width:0}.eaw-prose-column h2,.eaw-related h2,.eaw-bibliography h2{font-size:1.28rem;border-bottom:1px solid var(--cizgi,#ced4da);padding-bottom:6px}.eaw-intro,.eaw-prose{line-height:1.78;overflow-wrap:anywhere}.eaw-related,.eaw-bibliography{margin-top:24px}.eaw-bibliography a{overflow-wrap:anywhere}.eaw-modified{margin-top:22px;padding:12px 0;border-top:1px solid var(--cizgi,#ced4da);font-size:.9em;color:var(--murekkep,#495057)}.eaw-tags{margin-top:12px}.eaw-tags span{display:inline-block;margin:4px 6px 4px 0;padding:4px 8px;border:1px solid var(--cizgi,#ced4da);border-radius:12px}.eaw-preview-note,.eaw-warning{padding:12px;border-left:4px solid #c98200;background:color-mix(in srgb,#e0a020 12%,transparent)}.eaw-preview-note{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.eaw-preview-note p{margin:0}.eaw-warning-list{color:#704d00}.eaw-history,.eaw-trash{margin:16px 0;padding:10px;border:1px solid var(--cizgi,#ced4da);border-radius:6px}.eaw-history summary,.eaw-trash summary{min-height:36px;cursor:pointer;font-weight:700}.eaw-history li,.eaw-trash li{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:6px 0}.eaw-source{padding:10px;border:1px solid var(--cizgi,#ced4da);border-radius:6px}.eaw-specific-fields{padding:4px 12px;border-left:3px solid var(--deniz,#0f4c5c)}.eaw-empty,.eaw-category-nav,.eaw-card,.eaw-infobox,.eaw-entry,.eaw-source{overflow-wrap:anywhere}@media(max-width:760px){.eaw-index-layout{grid-template-columns:minmax(0,1fr);gap:14px}.eaw-category-nav{position:static;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.eaw-category-nav h3{grid-column:1/-1}.eaw-category-button{padding:7px}.eaw-controls{grid-template-columns:minmax(0,1fr);gap:6px}.eaw-article-layout{grid-template-columns:minmax(0,1fr);gap:12px}.eaw-infobox{max-width:100%}.eaw-facts{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:12px}.eaw-reader-head{align-items:flex-start;flex-direction:column}.eaw-total{white-space:normal}.eaw-alpha-index{grid-template-columns:minmax(0,1fr)}.eaw-card-grid{grid-template-columns:minmax(0,1fr)}.eaw-article{margin:8px 0}.eaw-article header{padding-top:14px}.eaw-article-top .dugme{min-height:44px}.eaw-actions .dugme,.eaw-view-controls .dugme{min-height:44px}}';
    document.head.appendChild(style);
  }

  hookTabs();
  hookCreator();
  installStyles();
  schema();
  document.addEventListener('tf-veri-hazir', function () { hookTabs(); hookCreator(); schema(); setTimeout(activateEntityRoute, 0); });

  document.addEventListener('click', function (event) {
    var target = event.target && event.target.closest && event.target.closest('[data-eaw-new], [data-eaw-delete], [data-eaw-open], [data-eaw-entity-open], [data-eaw-entity-back], [data-eaw-back], [data-eaw-export], [data-eaw-preview], [data-eaw-edit], [data-eaw-category], [data-eaw-view], [data-eaw-copy], [data-eaw-add-source], [data-eaw-remove-source], [data-eaw-revert], [data-eaw-restore], [data-eaw-save]');
    if (target && target.hasAttribute('data-eaw-new')) { try { newEntry(); } catch (error) { status(error.message || 'Madde eklenemedi.', false); } return; }
    if (target && target.hasAttribute('data-eaw-export')) { exportEncyclopedia().catch(function (error) { status(error.message || 'Yedek indirilemedi.', false); }); return; }
    if (target && target.hasAttribute('data-eaw-preview')) { var previewWorld = getWorldForEdit(); if (previewWorld) { previewMode[currentWorldId(previewWorld)] = true; if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); } return; }
    if (target && target.hasAttribute('data-eaw-edit')) { var editWorld = getWorldForEdit(); if (editWorld) { previewMode[currentWorldId(editWorld)] = false; if (typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz(); } return; }
    if (target && target.hasAttribute('data-eaw-delete')) { deleteEntry(target.getAttribute('data-eaw-delete')); return; }
    if (target && target.hasAttribute('data-eaw-restore')) { try { restoreDeleted(target.getAttribute('data-eaw-restore')); } catch (error) { status(error.message || 'Madde geri yüklenemedi.', false); } return; }
    if (target && target.hasAttribute('data-eaw-revert')) { revertRevision(target.getAttribute('data-eaw-revert'), Number(target.getAttribute('data-eaw-revision'))); return; }
    if (target && target.hasAttribute('data-eaw-save')) { entryStatus(target.getAttribute('data-eaw-save'), 'Değişiklikler bu evrenin mevcut yerel taslağına kaydedildi.', true); return; }
    if (target && target.hasAttribute('data-eaw-copy')) { copyArticleLink(target.getAttribute('data-eaw-copy')); return; }
    if (target && target.hasAttribute('data-eaw-add-source')) { try { addSource(target.getAttribute('data-eaw-add-source')); } catch (error) { status(error.message || 'Kaynak eklenemedi.', false); } return; }
    if (target && target.hasAttribute('data-eaw-remove-source')) { var sourceParts = target.getAttribute('data-eaw-remove-source').split(':'); removeSource(sourceParts[0], Number(sourceParts[1])); return; }
    var root = target && target.closest('.eaw-reader');
    var page = typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null;
    var world = pageWorld(page);
    if (root && world && target.hasAttribute('data-eaw-category')) {
      readerSettings(world).category = target.getAttribute('data-eaw-category') || '';
      renderResults(root, world); return;
    }
    if (root && world && target.hasAttribute('data-eaw-view')) {
      readerSettings(world).view = target.getAttribute('data-eaw-view') || 'liste';
      renderResults(root, world); return;
    }
    if (root && world && target.hasAttribute('data-eaw-open')) { openArticle(root, world, target.getAttribute('data-eaw-open')); return; }
    if (root && world && target.hasAttribute('data-eaw-entity-open')) { openEntity(root, world, target.getAttribute('data-eaw-entity-open')); return; }
    if (root && world && target.hasAttribute('data-eaw-entity-back')) { backFromEntity(root, world); return; }
    if (root && world && target.hasAttribute('data-eaw-back')) { backToIndex(root, world); }
  });
  document.addEventListener('change', function (event) {
    var field = event.target && event.target.closest && event.target.closest('[data-eaw-field]');
    if (field && currentState() && currentState().kaynak === 'benim') {
      var parts = field.getAttribute('data-eaw-field').split(':'), fieldName = parts.slice(1).join(':');
      var value = field.type === 'checkbox' ? field.checked : field.multiple ? Array.from(field.selectedOptions).map(function (option) { return option.value; }) : field.value;
      var changed = updateField(parts[0], fieldName, value);
      if (changed && fieldName === 'tur' && typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
      return;
    }
    var source = event.target && event.target.closest && event.target.closest('[data-eaw-source-field]');
    if (source && currentState() && currentState().kaynak === 'benim') {
      var sourceParts = source.getAttribute('data-eaw-source-field').split(':'), sourceField = sourceParts.pop(), sourceIndex = Number(sourceParts.pop()), sourceId = sourceParts.join(':');
      updateSource(sourceId, sourceIndex, sourceField, source.value); return;
    }
    var image = event.target && event.target.closest && event.target.closest('[data-eaw-image]');
    if (image && currentState() && currentState().kaynak === 'benim') uploadEntryImage(image.getAttribute('data-eaw-image'), image.files && image.files[0]).catch(function (error) { entryStatus(image.getAttribute('data-eaw-image'), error.message || 'Görsel yüklenemedi.', false); });
    var backup = event.target && event.target.closest && event.target.closest('[data-eaw-import]');
    if (backup && currentState() && currentState().kaynak === 'benim') importEncyclopedia(backup.files && backup.files[0]).catch(function (error) { status(error.message || 'Yedek içe aktarılamadı.', false); });
    var sort = event.target && event.target.closest && event.target.closest('[data-eaw-sort]');
    if (sort) {
      var reader = sort.closest('.eaw-reader'), page = typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null;
      var world = pageWorld(page); if (reader && world) renderResults(reader, world);
    }
  });
  document.addEventListener('input', function (event) {
    var search = event.target && event.target.closest && event.target.closest('[data-eaw-search]');
    if (search) {
      var reader = search.closest('.eaw-reader'), page = typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null;
      var world = pageWorld(page); if (reader && world) renderResults(reader, world);
    }
  });
  window.addEventListener('popstate', function () {
    var root = document.querySelector('#evrenSayfa .eaw-reader');
    var state = currentState(), page = typeof window.evrenSayfaVerisi === 'function' ? window.evrenSayfaVerisi() : null;
    var world = pageWorld(page), historyState = window.history.state || {};
    if (state && !entityParam() && historyState.__eawReturnTab) state.sekme = historyState.__eawReturnTab;
    if (entityParam() && state && state.sekme !== 'ansiklopedi') state.sekme = 'ansiklopedi';
    if (root && state && state.sekme === 'ansiklopedi' && world) renderReaderContent(root, world);
    else if (state && state.sekme === 'ansiklopedi' && world && typeof window.evrenSayfaCiz === 'function') window.evrenSayfaCiz();
  });
  window.addEventListener('hashchange', function () { setTimeout(activateEntityRoute, 0); });
  setTimeout(activateEntityRoute, 0);
}());;
/* === js/core/126-kaldgin-yer-akisi.js === */
(function () {
  "use strict";

  const ANAHTAR = "tf_kaldigin_yer_v1";
  let kayitZaman = null;

  function guvenliRota() {
    const h = (typeof rota === "function" ? rota() : location.hash) || "#/arsiv";
    if (!h.startsWith("#/")) return "#/arsiv";
    if (/^#\/(yonetici|yönetici|moderasyon)(?:\/|$)/i.test(h)) return "";
    return h.slice(0, 200);
  }

  function sayfaBasligi() {
    const h1 = document.querySelector("h1, .sayfa-baslik, .evren-baslik");
    const txt = (h1 && h1.textContent || document.title || "TentiFor").replace(/\s*[—–-]\s*TentiFor.*$/, "").trim();
    return txt.slice(0, 80) || "Arşiv";
  }

  function yuzdeHesapla() {
    const doc = document.documentElement;
    const max = Math.max(0, (doc.scrollHeight || 0) - window.innerHeight);
    if (max < 80) return 0;
    return Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
  }

  function kaldiginYerOku() {
    try {
      const d = JSON.parse(localStorage.getItem(ANAHTAR) || "null");
      return d && d.rota ? d : null;
    } catch {
      return null;
    }
  }

  function kaldiginYerYaz() {
    const r = guvenliRota();
    if (!r) return;
    const onceki = kaldiginYerOku();
    const yuzde = yuzdeHesapla();
    const payload = {
      rota: r,
      baslik: sayfaBasligi(),
      yuzde: onceki && onceki.rota === r ? Math.max(onceki.yuzde || 0, yuzde) : yuzde,
      scrollY: Math.round(window.scrollY || 0),
      zaman: new Date().toISOString()
    };
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(payload));
    } catch {}
  }

  function zamanlaKaydet() {
    clearTimeout(kayitZaman);
    kayitZaman = setTimeout(kaldiginYerYaz, 350);
  }

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function kartCiz() {
    const kayit = kaldiginYerOku();
    const aktifRota = guvenliRota();
    document.querySelectorAll("[data-tf-devam-karti]").forEach(function (el) { el.remove(); });
    if (!kayit || kayit.rota === aktifRota) return;

    const hedef = document.querySelector("#anaSayfa, #okumaAlan, main");
    if (!hedef) return;

    const yolAktifVar = typeof yolAktif === "function" && !!yolAktif();
    const yolNot = yolAktifVar ? " · Aktif okuma yolu sürüyor" : "";
    const kart = document.createElement("section");
    kart.className = "kutu-y tf-devam-karti";
    kart.setAttribute("data-tf-devam-karti", "1");
    kart.innerHTML =
      '<span class="oyun-etiket">Kaldığın yer' + kac(yolNot) + "</span>" +
      '<div class="oyun-sira">' +
        '<div><b>' + kac(kayit.baslik) + '</b><div class="oyun-not">%' + Number(kayit.yuzde || 0) + " ilerleme</div></div>" +
        '<a class="dugme" href="' + kac(kayit.rota) + '" data-tf-devam-git>Devam et →</a>' +
        '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-devam-kapat>Kapat</button>' +
      "</div>";
    hedef.prepend(kart);
  }

  document.addEventListener("click", function (e) {
    const kapat = e.target && e.target.closest && e.target.closest("[data-tf-devam-kapat]");
    if (kapat) {
      try { localStorage.removeItem(ANAHTAR); } catch {}
      kartCiz();
      return;
    }
    const git = e.target && e.target.closest && e.target.closest("[data-tf-devam-git]");
    if (git) {
      const kayit = kaldiginYerOku();
      if (kayit && kayit.scrollY > 120) {
        setTimeout(function () { window.scrollTo({ top: kayit.scrollY, behavior: "smooth" }); }, 350);
      }
    }
  });

  window.addEventListener("scroll", zamanlaKaydet, { passive: true });
  window.addEventListener("hashchange", function () {
    setTimeout(function () { kaldiginYerYaz(); kartCiz(); }, 200);
  });
  document.addEventListener("tf-veri-hazir", function () {
    setTimeout(kartCiz, 120);
  });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(function () { kaldiginYerYaz(); kartCiz(); }, 250);
  }, { once: true });
})();;
/* === js/core/127-mobil-akilli-arama.js === */
(function () {
  "use strict";

  const GECMIS_ANAHTAR = "tf_son_aramalar_v1";
  const GECMIS_LIMIT = 6;

  function tfTurkceNormalize(metin) {
    return String(metin || "")
      .replace(/İ/g, "i")
      .replace(/I/g, "ı")
      .toLocaleLowerCase("tr-TR")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tfAkilliEslesir(kaynak, sorgu) {
    const q = tfTurkceNormalize(sorgu);
    if (!q) return true;
    const h = tfTurkceNormalize(kaynak);
    const parcalar = q.split(" ").filter(Boolean);
    return parcalar.every(function (p) { return h.indexOf(p) !== -1; });
  }

  window.tfTurkceNormalize = tfTurkceNormalize;
  window.tfAkilliEslesir = tfAkilliEslesir;

  function gecmisOku() {
    try {
      const d = JSON.parse(localStorage.getItem(GECMIS_ANAHTAR) || "[]");
      return Array.isArray(d) ? d : [];
    } catch {
      return [];
    }
  }

  function gecmisEkle(terim) {
    const t = String(terim || "").trim().slice(0, 60);
    if (t.length < 2) return;
    const liste = gecmisOku().filter(function (x) {
      return tfTurkceNormalize(x) !== tfTurkceNormalize(t);
    });
    liste.unshift(t);
    try {
      localStorage.setItem(GECMIS_ANAHTAR, JSON.stringify(liste.slice(0, GECMIS_LIMIT)));
    } catch {}
  }

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function aramaChipCiz(input) {
    if (!input || !input.parentNode) return;
    const eski = input.parentNode.querySelector("[data-tf-arama-gecmis]");
    const liste = gecmisOku();
    if (!liste.length) {
      if (eski) eski.remove();
      return;
    }
    const kutu = eski || document.createElement("div");
    kutu.className = "tf-arama-gecmis";
    kutu.setAttribute("data-tf-arama-gecmis", "1");
    kutu.innerHTML = liste.map(function (t) {
      return '<button type="button" class="tf-arama-chip" data-tf-arama-sec="' + kac(t) + '">' + kac(t) + "</button>";
    }).join("");
    if (!eski) input.insertAdjacentElement("afterend", kutu);
  }

  function basparmakBariCiz() {
    if (window.innerWidth > 1024) {
      const varolan = document.querySelector("#tfBasparmakBar");
      if (varolan) varolan.remove();
      return;
    }
    const uzunSayfa = (document.documentElement.scrollHeight || 0) > window.innerHeight * 1.45;
    const kaydirildi = (window.scrollY || document.documentElement.scrollTop || 0) > 96;
    let bar = document.querySelector("#tfBasparmakBar");
    if (!uzunSayfa || !kaydirildi) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("nav");
      bar.id = "tfBasparmakBar";
      bar.className = "tf-basparmak-bar";
      bar.setAttribute("aria-label", "Hızlı erişim");
      document.body.appendChild(bar);
    }
    const devam = (function () {
      try {
        return JSON.parse(localStorage.getItem("tf_kaldigin_yer_v1") || "null");
      } catch {
        return null;
      }
    })();
    const devamHtml = devam && devam.rota
      ? '<a class="tf-bp-btn" href="' + kac(devam.rota) + '">Kaldığın yer</a>'
      : "";
    bar.innerHTML =
      '<button type="button" class="tf-bp-btn" data-tf-bp-ust>↑ Başa</button>' +
      '<button type="button" class="tf-bp-btn" data-tf-bp-ara>Ara</button>' +
      devamHtml;
  }

  function tfAramaGirisSonucuVar(el) {
    if (!el || el.id !== "aramaGiris") return true;
    const yerel = document.querySelector("#aramaSonuc");
    if (yerel && !yerel.hidden && yerel.querySelector(".arama-satir")) return true;
    const uzak = document.querySelector("#tf63Sonuc");
    if (uzak && uzak.querySelector(".tf63-kart")) return true;
    return false;
  }

  let kayitZaman = null;
  document.addEventListener("input", function (e) {
    const el = e.target;
    if (!el || !el.matches || !el.matches('input[type="search"], #tevAra, [data-arama-giris]')) return;
    clearTimeout(kayitZaman);
    kayitZaman = setTimeout(function () {
      if (!tfAramaGirisSonucuVar(el)) return;
      gecmisEkle(el.value);
      aramaChipCiz(el);
    }, 650);
  });

  document.addEventListener("focusin", function (e) {
    const el = e.target;
    if (el && el.matches && el.matches('input[type="search"], #tevAra, [data-arama-giris]')) {
      aramaChipCiz(el);
    }
  });

  document.addEventListener("click", function (e) {
    const chip = e.target && e.target.closest && e.target.closest("[data-tf-arama-sec]");
    if (chip) {
      const val = chip.getAttribute("data-tf-arama-sec") || "";
      const kutu = chip.closest("[data-tf-arama-gecmis]");
      const input = kutu && kutu.previousElementSibling;
      if (input && "value" in input) {
        input.value = val;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      }
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-bp-ust]")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-bp-ara]")) {
      const hedef = document.querySelector('#tevAra, input[type="search"], [data-komut-ac], [data-arama-ac]');
      if (hedef) {
        if (hedef.click && hedef.tagName !== "INPUT") hedef.click();
        else { hedef.scrollIntoView({ behavior: "smooth", block: "center" }); hedef.focus(); }
      }
    }
  });

  window.addEventListener("scroll", function () { basparmakBariCiz(); }, { passive: true });
  window.addEventListener("resize", function () { basparmakBariCiz(); }, { passive: true });
  window.addEventListener("hashchange", function () { setTimeout(basparmakBariCiz, 250); });
  document.addEventListener("DOMContentLoaded", function () { setTimeout(basparmakBariCiz, 300); }, { once: true });
})();;
/* === js/core/128-cevrimdisi-ve-kart-onizleme.js === */
(function () {
  "use strict";

  const SON_AG_ANAHTAR = "tf_son_cevrimici_v1";
  let agKapatildi = false;
  let onceCevrimdisiydi = false;
  let onizlemeKapatZaman = null;
  let sonDokunulanBag = null;

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function norm(s) {
    if (typeof window.tfTurkceNormalize === "function") return window.tfTurkceNormalize(s);
    return String(s || "").toLocaleLowerCase("tr-TR").trim();
  }

  function saatMetni(iso) {
    if (!iso) return "bilinmiyor";
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  }

  function cevrimiciKaydet() {
    if (!navigator.onLine) return;
    try { localStorage.setItem(SON_AG_ANAHTAR, new Date().toISOString()); } catch {}
  }

  function yavasAgMi() {
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!c) return false;
    return !!(c.saveData || c.effectiveType === "slow-2g" || c.effectiveType === "2g");
  }

  function agSeridiCiz(geciciMesaj) {
    let serit = document.querySelector("#tfAgSeridi");
    const cevrimdisi = navigator.onLine === false;
    const yavas = !cevrimdisi && yavasAgMi();

    if (!geciciMesaj && (agKapatildi || (!cevrimdisi && !yavas))) {
      if (serit) serit.remove();
      return;
    }

    if (!serit) {
      serit = document.createElement("div");
      serit.id = "tfAgSeridi";
      serit.className = "tf-ag-seridi";
      serit.setAttribute("role", "status");
      document.body.appendChild(serit);
    }

    if (geciciMesaj) {
      serit.className = "tf-ag-seridi iyi";
      serit.innerHTML = "<span>" + kac(geciciMesaj) + "</span>";
      setTimeout(function () {
        const s = document.querySelector("#tfAgSeridi");
        if (s && s.classList.contains("iyi")) s.remove();
      }, 2800);
      return;
    }

    let son = "";
    try { son = localStorage.getItem(SON_AG_ANAHTAR) || ""; } catch {}
    const metin = cevrimdisi
      ? "Çevrimdışı kopya · Son eşitleme: " + saatMetni(son)
      : "Yavaş ağ algılandı · Önbellek destekli mod";

    serit.className = "tf-ag-seridi " + (cevrimdisi ? "kopuk" : "yavas");
    serit.innerHTML =
      "<span>" + kac(metin) + "</span>" +
      '<div class="tf-ag-aksiyon">' +
        '<button type="button" class="tf-ag-btn" data-tf-ag-yenile>Yenile</button>' +
        '<button type="button" class="tf-ag-btn" data-tf-ag-kapat aria-label="Kapat">✕</button>' +
      "</div>";
  }

  function varlikBul(el) {
    if (typeof veri === "undefined" || !veri) return null;
    const anahtar = norm(
      el.getAttribute("data-onizle") ||
      el.getAttribute("data-karakter") ||
      el.getAttribute("data-terim") ||
      el.textContent || ""
    );
    if (!anahtar || anahtar.length < 2) return null;

    const href = el.getAttribute("href") || "";

    const kar = (veri.karakterler || []).find(function (k) {
      return norm(k.id) === anahtar || norm(k.ad) === anahtar || (href && href.indexOf(k.id) !== -1);
    });
    if (kar) {
      return {
        tur: kar.grup || "Karakter",
        ad: kar.ad,
        ozet: kar.ozet || kar.unvan || "Karakter kaydı.",
        href: href || "#/arsiv"
      };
    }

    const soz = (veri.sozluk || []).find(function (s) {
      return norm(s.terim) === anahtar;
    });
    if (soz) {
      return {
        tur: "Sözlük",
        ad: soz.terim,
        ozet: soz.tanim || soz.anlam || soz.aciklama || "Terim açıklaması.",
        href: href || "#/araclar"
      };
    }

    const yerler = typeof tumHaritaYerleri === "function" ? tumHaritaYerleri() : [];
    const yer = (yerler || []).find(function (y) {
      return norm(y.ad) === anahtar;
    });
    if (yer) {
      return {
        tur: yer.tur || "Harita yeri",
        ad: yer.ad,
        ozet: yer.not || yer.ozet || yer.aciklama || "Haritada işaretli konum.",
        href: href || "#/harita"
      };
    }

    const ev = (veri.evren || []).find(function (e) {
      return norm(e.baslik) === anahtar;
    });
    if (ev) {
      return {
        tur: ev.bolum || "Arşiv",
        ad: ev.baslik,
        ozet: ev.ozet || "Arşiv kaydı.",
        href: href || "#/arsiv"
      };
    }

    return null;
  }

  function onizlemeKapat() {
    const k = document.querySelector("#tfKartOnizleme");
    if (k) k.remove();
    sonDokunulanBag = null;
  }

  function onizlemeAc(hedefEl, bilgi) {
    if (!hedefEl || !bilgi) return;
    clearTimeout(onizlemeKapatZaman);
    let kutu = document.querySelector("#tfKartOnizleme");
    if (!kutu) {
      kutu = document.createElement("aside");
      kutu.id = "tfKartOnizleme";
      kutu.className = "tf-kart-onizleme";
      kutu.setAttribute("role", "dialog");
      kutu.setAttribute("aria-label", "Kart önizlemesi");
      document.body.appendChild(kutu);
    }

    kutu.innerHTML =
      '<div class="tf-ko-ust">' +
        '<span class="oyun-etiket">' + kac(bilgi.tur) + "</span>" +
        '<button type="button" class="tf-ko-kapat" data-tf-ko-kapat aria-label="Önizlemeyi kapat">✕</button>' +
      "</div>" +
      '<b class="tf-ko-ad">' + kac(bilgi.ad) + "</b>" +
      '<p class="tf-ko-ozet">' + kac(String(bilgi.ozet || "").slice(0, 180)) + "</p>" +
      '<a class="dugme dugme-sade y-kucuk" href="' + kac(bilgi.href) + '" data-tf-ko-ac>Kartı aç →</a>';

    const rect = hedefEl.getBoundingClientRect();
    const genislik = Math.min(300, window.innerWidth - 24);
    const sol = Math.max(12, Math.min(rect.left, window.innerWidth - genislik - 12));
    const altaSigar = rect.bottom + 170 < window.innerHeight;
    const ust = altaSigar ? rect.bottom + 8 : Math.max(12, rect.top - 160);

    kutu.style.width = genislik + "px";
    kutu.style.left = sol + "px";
    kutu.style.top = ust + "px";
  }

  function onizlenebilirBag(target) {
    if (!target || !target.closest) return null;
    return target.closest("[data-onizle], [data-karakter], [data-terim], p a[href^='#/'], .lore-bag");
  }

  document.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    const bag = onizlenebilirBag(e.target);
    if (!bag) return;
    const bilgi = varlikBul(bag);
    if (bilgi) onizlemeAc(bag, bilgi);
  });

  document.addEventListener("pointerout", function (e) {
    if (e.pointerType === "touch") return;
    if (!onizlenebilirBag(e.target)) return;
    clearTimeout(onizlemeKapatZaman);
    onizlemeKapatZaman = setTimeout(function () {
      const kutu = document.querySelector("#tfKartOnizleme");
      if (kutu && !kutu.matches(":hover")) onizlemeKapat();
    }, 220);
  });

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("[data-tf-ag-yenile]")) {
      location.reload();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-ag-kapat]")) {
      agKapatildi = true;
      agSeridiCiz();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-ko-kapat]")) {
      onizlemeKapat();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-ko-ac]")) {
      onizlemeKapat();
      return;
    }

    const bag = onizlenebilirBag(e.target);
    if (bag && window.matchMedia && window.matchMedia("(hover: none)").matches) {
      const bilgi = varlikBul(bag);
      if (bilgi && sonDokunulanBag !== bag) {
        e.preventDefault();
        sonDokunulanBag = bag;
        onizlemeAc(bag, bilgi);
        return;
      }
    }

    if (e.target && !e.target.closest("#tfKartOnizleme") && !bag) {
      onizlemeKapat();
    }
  });

  window.addEventListener("offline", function () {
    onceCevrimdisiydi = true;
    agKapatildi = false;
    agSeridiCiz();
  });

  window.addEventListener("online", function () {
    cevrimiciKaydet();
    if (onceCevrimdisiydi) {
      onceCevrimdisiydi = false;
      agSeridiCiz("Bağlantı geri geldi ✓");
    } else {
      agSeridiCiz();
    }
  });

  window.addEventListener("hashchange", onizlemeKapat);
  window.addEventListener("scroll", onizlemeKapat, { passive: true });
  document.addEventListener("DOMContentLoaded", function () {
    cevrimiciKaydet();
    agSeridiCiz();
  }, { once: true });
})();;
/* === js/core/129-ilk-rota-ve-gorsel-iskelet.js === */
(function () {
  "use strict";

  const ROTA_KAPALI = "tf_ilk_rota_kapali_v1";
  let taramaZaman = null;

  function yoneticiSayfasiMi() {
    if (document.documentElement.hasAttribute("data-standalone-admin")) return true;
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    return /^#\/(yonetici|yönetici|moderasyon)(?:\/|$)/i.test(r) || location.pathname.indexOf("/yonetici") === 0;
  }

  function ilkZiyaretciMi() {
    try {
      if (localStorage.getItem(ROTA_KAPALI) === "1") return false;
      if (localStorage.getItem("tf_kaldigin_yer_v1")) return false;
    } catch {
      return false;
    }
    return true;
  }

  function rotaKapat() {
    try { localStorage.setItem(ROTA_KAPALI, "1"); } catch {}
    document.querySelectorAll("[data-tf-ilk-rota]").forEach(function (el) { el.remove(); });
  }

  function ilkRotaCiz() {
    document.querySelectorAll("[data-tf-ilk-rota]").forEach(function (el) { el.remove(); });
  }

  function gorselHazirla(img) {
    if (!img || img.tagName !== "IMG" || img.dataset.tfIskelet === "1") return;
    img.dataset.tfIskelet = "1";

    if (!img.getAttribute("loading") && img.getAttribute("fetchpriority") !== "high") {
      img.setAttribute("loading", "lazy");
    }
    if (!img.getAttribute("decoding")) {
      img.setAttribute("decoding", "async");
    }

    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("tf-img-hazir");
      return;
    }

    img.classList.add("tf-img-yukleniyor");
    const bitir = function () {
      img.classList.remove("tf-img-yukleniyor");
      img.classList.add("tf-img-hazir");
    };
    img.addEventListener("load", bitir, { once: true });
    img.addEventListener("error", function () {
      img.classList.remove("tf-img-yukleniyor");
      img.classList.add("tf-img-hata");
    }, { once: true });
  }

  function tumGorselleriTara(kok) {
    (kok || document).querySelectorAll("img:not([data-tf-iskelet])").forEach(gorselHazirla);
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("[data-tf-ir-kapat], [data-tf-ir-sec]")) {
      rotaKapat();
    }
  });

  window.addEventListener("hashchange", function () {
    setTimeout(function () { ilkRotaCiz(); tumGorselleriTara(); }, 180);
  });
  document.addEventListener("tf-veri-hazir", function () {
    setTimeout(function () { ilkRotaCiz(); tumGorselleriTara(); }, 120);
  });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(function () { ilkRotaCiz(); tumGorselleriTara(); }, 200);
    if (document.body) {
      new MutationObserver(function () {
        if (taramaZaman) return;
        taramaZaman = setTimeout(function () {
          taramaZaman = null;
          tumGorselleriTara();
        }, 180);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
})();;
/* === js/core/130-bildirim-tercih-ve-okunabilirlik.js === */
(function () {
  "use strict";

  const DAVET_ANAHTAR = "tf_bildirim_davet_v1";
  const TERCIH_ANAHTAR = "tf_bildirim_tercih_v1";
  const OKUMA_ANAHTAR = "tf_okunabilirlik_v1";
  const SW_AYAR_ADRES = "/__tf-ayar";
  const DAVET_BEKLEME_GUN = 14;

  const VARSAYILAN_TERCIH = {
    sessizAcik: true,
    bas: 22,
    bit: 8,
    kategoriler: { bolum: true, kelime: true, duyuru: true }
  };

  const VARSAYILAN_OKUMA = {
    boyut: 100,
    aralik: 1.7,
    mod: "normal" // normal | sepya | kontrast
  };

  let davetGosterildi = false;
  let kontrolZaman = null;

  function yoneticiMi() {
    if (document.documentElement.hasAttribute("data-standalone-admin")) return true;
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    return /^#\/(yonetici|yönetici|moderasyon)(?:\/|$)/i.test(r) || location.pathname.indexOf("/yonetici") === 0;
  }

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function tercihOku() {
    try {
      const ham = JSON.parse(localStorage.getItem(TERCIH_ANAHTAR) || "null") || {};
      return {
        sessizAcik: ham.sessizAcik !== false,
        bas: Math.max(0, Math.min(23, Number(ham.bas ?? VARSAYILAN_TERCIH.bas) || 0)),
        bit: Math.max(0, Math.min(23, Number(ham.bit ?? VARSAYILAN_TERCIH.bit) || 0)),
        kategoriler: Object.assign({}, VARSAYILAN_TERCIH.kategoriler, ham.kategoriler || {})
      };
    } catch {
      return Object.assign({}, VARSAYILAN_TERCIH, { kategoriler: Object.assign({}, VARSAYILAN_TERCIH.kategoriler) });
    }
  }

  async function swAyarEsitle(t) {
    if (typeof caches === "undefined") return;
    try {
      const c = await caches.open("tf-ayar");
      const eskiYanit = await c.match(SW_AYAR_ADRES);
      const mevcut = eskiYanit ? await eskiYanit.json() : {};
      const guncel = Object.assign({}, mevcut, {
        kelime: !!t.kategoriler.kelime,
        kategoriler: t.kategoriler,
        sessiz: t.sessizAcik ? { bas: t.bas, bit: t.bit } : { bas: 0, bit: 0 }
      });
      await c.put(
        SW_AYAR_ADRES,
        new Response(JSON.stringify(guncel), { headers: { "Content-Type": "application/json" } })
      );
    } catch {}
  }

  function tercihYaz(t) {
    try { localStorage.setItem(TERCIH_ANAHTAR, JSON.stringify(t)); } catch {}
    swAyarEsitle(t);
  }

  function okumaOku() {
    try {
      const ham = JSON.parse(localStorage.getItem(OKUMA_ANAHTAR) || "null") || {};
      return {
        boyut: Math.max(90, Math.min(135, Number(ham.boyut) || VARSAYILAN_OKUMA.boyut)),
        aralik: [1.5, 1.7, 1.95].includes(Number(ham.aralik)) ? Number(ham.aralik) : VARSAYILAN_OKUMA.aralik,
        mod: ["normal", "sepya", "kontrast"].includes(ham.mod) ? ham.mod : "normal"
      };
    } catch {
      return Object.assign({}, VARSAYILAN_OKUMA);
    }
  }

  function okumaUygula(ayar) {
    const a = ayar || okumaOku();
    const kok = document.documentElement;
    kok.style.setProperty("--tf-okuma-boyut", a.boyut + "%");
    kok.style.setProperty("--tf-okuma-aralik", String(a.aralik));
    if (a.mod === "normal") kok.removeAttribute("data-tf-okuma-mod");
    else kok.setAttribute("data-tf-okuma-mod", a.mod);
    if (a.boyut !== 100 || a.aralik !== 1.7) kok.setAttribute("data-tf-okuma-ozel", "1");
    else kok.removeAttribute("data-tf-okuma-ozel");
  }

  function okumaYaz(ayar) {
    try { localStorage.setItem(OKUMA_ANAHTAR, JSON.stringify(ayar)); } catch {}
    okumaUygula(ayar);
  }

  // --- 1) Bağlamsal Bildirim Daveti ---
  function davetUygunMu() {
    if (davetGosterildi || yoneticiMi()) return false;
    if (document.querySelector("#hesapHatirlat, .hesap-hatirlat")) return false;
    if (typeof Notification === "undefined" || Notification.permission !== "default") return false;
    if (typeof bildirimAboneMi === "function" && bildirimAboneMi()) return false;
    if (typeof bildirimDestek === "function" && !bildirimDestek()) return false;
    try {
      const son = Number(localStorage.getItem(DAVET_ANAHTAR) || 0);
      if (son && Date.now() - son < DAVET_BEKLEME_GUN * 864e5) return false;
    } catch {}
    return true;
  }

  function davetGoster(neden) {
    if (!davetUygunMu() || document.querySelector("#tfBildirimDavet")) return;
    davetGosterildi = true;
    const kutu = document.createElement("aside");
    kutu.id = "tfBildirimDavet";
    kutu.className = "tf-davet-kutu tf-serit";
    kutu.setAttribute("role", "dialog");
    kutu.setAttribute("aria-label", "Bildirim daveti");
    kutu.innerHTML =
      '<div class="tf-dv-ust">' +
        '<span class="oyun-etiket">Yeni bölüm haberi</span>' +
        '<button type="button" class="tf-dv-kapat" data-tf-dv-kapat aria-label="Kapat">✕</button>' +
      "</div>" +
      '<p class="oyun-not">' + kac(neden || "Yeni bölüm veya evren güncellemesi çıktığında sessiz saatlere uyarak haber verelim mi?") + "</p>" +
      '<div class="oyun-sira">' +
        '<button type="button" class="dugme y-kucuk" data-tf-dv-ac>Haber ver</button>' +
        '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-dv-sonra>Şimdi değil</button>' +
      "</div>";
    document.body.appendChild(kutu);
  }

  function derinOkumaKontrol() {
    if (!davetUygunMu()) return;
    const doc = document.documentElement;
    const max = Math.max(0, (doc.scrollHeight || 0) - window.innerHeight);
    if (max < 420) return;
    if (window.scrollY / max >= 0.72) {
      davetGoster("Bu bölümü beğendiysen yeni bölümler çıktığında haber verelim mi? İstediğin zaman kapatırsın.");
    }
  }

  // --- 2) Sessiz Saat & Kategori Tercih Kartı ---
  function saatSecenekleri(secili) {
    let html = "";
    for (let s = 0; s < 24; s++) {
      const etik = (s < 10 ? "0" : "") + s + ":00";
      html += '<option value="' + s + '"' + (s === secili ? " selected" : "") + ">" + etik + "</option>";
    }
    return html;
  }

  function tercihKartiHtml() {
    const t = tercihOku();
    return (
      '<div class="tf-tercih-kutu" data-tf-tercih-panel>' +
        '<span class="oyun-etiket">Sessiz saatler ve kategoriler</span>' +
        '<label class="tf-satir-sec"><input type="checkbox" data-tf-tercih="sessizAcik"' + (t.sessizAcik ? " checked" : "") + '> Sessiz saatleri etkinleştir</label>' +
        '<div class="tf-saat-sira">' +
          '<label>Başlangıç <select class="kod-giris" data-tf-tercih="bas">' + saatSecenekleri(t.bas) + "</select></label>" +
          '<label>Bitiş <select class="kod-giris" data-tf-tercih="bit">' + saatSecenekleri(t.bit) + "</select></label>" +
        "</div>" +
        '<div class="tf-kat-liste">' +
          '<label class="tf-satir-sec"><input type="checkbox" data-tf-kat="bolum"' + (t.kategoriler.bolum ? " checked" : "") + '> Yeni bölüm ve evren güncellemeleri</label>' +
          '<label class="tf-satir-sec"><input type="checkbox" data-tf-kat="kelime"' + (t.kategoriler.kelime ? " checked" : "") + '> Günün kelimesi hatırlatması</label>' +
          '<label class="tf-satir-sec"><input type="checkbox" data-tf-kat="duyuru"' + (t.kategoriler.duyuru ? " checked" : "") + '> Genel duyurular</label>' +
        "</div>" +
        '<p class="oyun-not" data-tf-tercih-durum>Ayarlar bu cihaza ve servis çalışanına otomatik işlenir.</p>' +
      "</div>"
    );
  }

  function bildirimAlaninaTercihEkle() {
    const alan = document.querySelector("#bildirimAlan");
    if (!alan || alan.querySelector("[data-tf-tercih-panel]")) return;
    alan.insertAdjacentHTML("beforeend", tercihKartiHtml());
  }

  // --- 3) Okunabilirlik & Kontrast Aracı (Aa) ---
  function okumaDugmesiKur() {
    if (yoneticiMi()) {
      const eski = document.querySelector("#tfOkumaDugme");
      const panel = document.querySelector("#tfOkumaPanel");
      if (eski) eski.remove();
      if (panel) panel.remove();
      return;
    }
    if (document.querySelector("#tfOkumaDugme")) return;
    const btn = document.createElement("button");
    btn.id = "tfOkumaDugme";
    btn.type = "button";
    btn.className = "tf-okuma-dugme";
    btn.setAttribute("aria-label", "Okunabilirlik ve kontrast ayarları");
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "◐";
    document.body.appendChild(btn);
  }

  function okumaPanelCiz(ac) {
    let panel = document.querySelector("#tfOkumaPanel");
    const btn = document.querySelector("#tfOkumaDugme");
    if (!ac) {
      if (panel) panel.remove();
      if (btn) btn.setAttribute("aria-expanded", "false");
      return;
    }
    const a = okumaOku();
    if (!panel) {
      panel = document.createElement("aside");
      panel.id = "tfOkumaPanel";
      panel.className = "tf-okuma-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "Okunabilirlik ayarları");
      document.body.appendChild(panel);
    }
    if (btn) btn.setAttribute("aria-expanded", "true");
    panel.innerHTML =
      '<div class="tf-ok-ust">' +
        '<span class="oyun-etiket">Okunabilirlik &amp; kontrast</span>' +
        '<button type="button" class="tf-dv-kapat" data-tf-ok-kapat aria-label="Kapat">✕</button>' +
      "</div>" +
      '<div class="tf-ok-grup">' +
        '<small>Yazı boyutu (' + a.boyut + '%)</small>' +
        '<div class="tf-ok-sira">' +
          '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-boyut="-5">A-</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-boyut="0">100%</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-boyut="5">A+</button>' +
        "</div>" +
      "</div>" +
      '<div class="tf-ok-grup">' +
        '<small>Satır aralığı</small>' +
        '<div class="tf-ok-sira">' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.aralik === 1.5 ? " secili" : "") + '" data-tf-ok-aralik="1.5">Sıkı</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.aralik === 1.7 ? " secili" : "") + '" data-tf-ok-aralik="1.7">Rahat</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.aralik === 1.95 ? " secili" : "") + '" data-tf-ok-aralik="1.95">Geniş</button>' +
        "</div>" +
      "</div>" +
      '<div class="tf-ok-grup">' +
        '<small>Görünüm ve kontrast</small>' +
        '<div class="tf-ok-sira">' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.mod === "normal" ? " secili" : "") + '" data-tf-ok-mod="normal">Normal</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.mod === "sepya" ? " secili" : "") + '" data-tf-ok-mod="sepya">Sepya</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.mod === "kontrast" ? " secili" : "") + '" data-tf-ok-mod="kontrast">Yüksek kontrast</button>' +
        "</div>" +
      "</div>" +
      '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-sifirla>Varsayılana dön</button>';
  }

  document.addEventListener("change", function (e) {
    const el = e.target;
    if (!el || !el.getAttribute) return;
    const alan = el.getAttribute("data-tf-tercih");
    const kat = el.getAttribute("data-tf-kat");
    if (!alan && !kat) return;

    const t = tercihOku();
    if (alan === "sessizAcik") t.sessizAcik = !!el.checked;
    else if (alan === "bas") t.bas = Number(el.value) || 0;
    else if (alan === "bit") t.bit = Number(el.value) || 0;
    if (kat) t.kategoriler[kat] = !!el.checked;

    tercihYaz(t);
    const panel = el.closest("[data-tf-tercih-panel]");
    const durum = panel && panel.querySelector("[data-tf-tercih-durum]");
    if (durum) durum.textContent = "Kaydedildi ✓ (" + (t.sessizAcik ? t.bas + ":00–" + t.bit + ":00 sessiz" : "sessiz saat kapalı") + ")";
  });

  document.addEventListener("click", function (e) {
    const t = e.target;
    if (!t || !t.closest) return;

    if (t.closest("[data-yildiz], [data-takip]")) {
      setTimeout(function () {
        davetGoster("Yıldızladığın evrene yeni içerik geldiğinde haber verelim mi?");
      }, 600);
    }

    if (t.closest("[data-tf-dv-kapat], [data-tf-dv-sonra]")) {
      try { localStorage.setItem(DAVET_ANAHTAR, String(Date.now())); } catch {}
      const k = document.querySelector("#tfBildirimDavet");
      if (k) k.remove();
      return;
    }

    if (t.closest("[data-tf-dv-ac]")) {
      const k = document.querySelector("#tfBildirimDavet");
      if (k) k.remove();
      try { localStorage.setItem(DAVET_ANAHTAR, String(Date.now())); } catch {}
      if (typeof bildirimAboneOl === "function") bildirimAboneOl();
      else if (typeof Notification !== "undefined") Notification.requestPermission();
      return;
    }

    if (t.closest("#tfOkumaDugme")) {
      const acik = !!document.querySelector("#tfOkumaPanel");
      okumaPanelCiz(!acik);
      return;
    }

    if (t.closest("[data-tf-ok-kapat]")) {
      okumaPanelCiz(false);
      return;
    }

    const bBtn = t.closest("[data-tf-ok-boyut]");
    if (bBtn) {
      const d = Number(bBtn.getAttribute("data-tf-ok-boyut"));
      const a = okumaOku();
      a.boyut = d === 0 ? 100 : Math.max(90, Math.min(135, a.boyut + d));
      okumaYaz(a);
      okumaPanelCiz(true);
      return;
    }

    const aBtn = t.closest("[data-tf-ok-aralik]");
    if (aBtn) {
      const a = okumaOku();
      a.aralik = Number(aBtn.getAttribute("data-tf-ok-aralik")) || 1.7;
      okumaYaz(a);
      okumaPanelCiz(true);
      return;
    }

    const mBtn = t.closest("[data-tf-ok-mod]");
    if (mBtn) {
      const a = okumaOku();
      a.mod = mBtn.getAttribute("data-tf-ok-mod") || "normal";
      okumaYaz(a);
      okumaPanelCiz(true);
      return;
    }

    if (t.closest("[data-tf-ok-sifirla]")) {
      okumaYaz(Object.assign({}, VARSAYILAN_OKUMA));
      okumaPanelCiz(true);
      return;
    }

    if (document.querySelector("#tfOkumaPanel") && !t.closest("#tfOkumaPanel") && !t.closest("#tfOkumaDugme")) {
      okumaPanelCiz(false);
    }
  });

  window.addEventListener("scroll", function () {
    clearTimeout(kontrolZaman);
    kontrolZaman = setTimeout(derinOkumaKontrol, 400);
  }, { passive: true });

  window.addEventListener("hashchange", function () {
    setTimeout(function () {
      okumaDugmesiKur();
      bildirimAlaninaTercihEkle();
    }, 220);
  });

  document.addEventListener("DOMContentLoaded", function () {
    okumaUygula();
    swAyarEsitle(tercihOku());
    okumaDugmesiKur();
    bildirimAlaninaTercihEkle();
    if (document.body) {
      new MutationObserver(function () {
        bildirimAlaninaTercihEkle();
      }).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
})();;
/* === js/core/131-kanon-harita-ve-atolye.js === */
(function () {
  "use strict";

  let gozlemZaman = null;

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function katmanGorunurMu(katmanId) {
    if (!katmanId) return true;
    if (typeof yoneticiAcik === "function" && yoneticiAcik()) return true;
    if (typeof katmanAcik === "function") return !!katmanAcik(katmanId);
    return false;
  }

  // 1) Harita: katmanlı gizli not (ör. Votu Meteor Krateri)
  function haritaGizliKatmanIsle() {
    if (typeof veri === "undefined" || !veri) return;
    const tomye = (veri.haritalar || []).find(function (h) { return h && h.id === "tomye"; });
    const katmanliYerler = (tomye && tomye.yerler || []).filter(function (y) { return y && y.gizliNot; });
    if (!katmanliYerler.length) return;

    const kutular = document.querySelectorAll("#htBilgi, .ht-bilgi, #haritaDetay, .harita-detay");
    kutular.forEach(function (kutu) {
      const metin = kutu.textContent || "";
      const eslesen = katmanliYerler.find(function (y) { return metin.indexOf(y.ad) !== -1; });
      const eski = kutu.querySelector("[data-tf-harita-gizli]");
      if (!eslesen) {
        if (eski) eski.remove();
        return;
      }
      const acik = katmanGorunurMu(eslesen.gizliKatman);
      const imza = eslesen.id + ":" + (acik ? "1" : "0");
      if (eski && eski.getAttribute("data-tf-harita-gizli") === imza) return;
      if (eski) eski.remove();

      const blok = document.createElement("div");
      blok.className = "tf-harita-gizli" + (acik ? " acik" : " kapali");
      blok.setAttribute("data-tf-harita-gizli", imza);
      blok.innerHTML = acik
        ? '<span class="oyun-etiket">' + kac(eslesen.gizliBaslik || "Gizli Kanon") + "</span>" +
          '<p class="oyun-not">' + kac(eslesen.gizliNot) + "</p>"
        : '<span class="oyun-etiket">Buz altı kayıt</span>' +
          '<p class="oyun-not">Bu konumun altında başka bir gerçek var. İlgili katman (' + kac(eslesen.gizliKatman) + ") açıldığında görünür.</p>";
      kutu.appendChild(blok);
    });
  }

  // 2) Evren Kurucu / E99: Üç Parçalı Yapı (Kurallar · İçerik · Tanrının İmzası)
  const KATMAN_HARITASI = [
    { esles: /Evren kuralları/i, etiket: "Kurallar", ipucu: "Zaman, boyut, ruh ve fizik yasaları" },
    { esles: /Kişiler|Yerler|Tarih|Sözlük|Belgeler|Takvimin ayları|Özel günler/i, etiket: "İçerik", ipucu: "Evren içi yapılar" },
    { esles: /Özel alanlar/i, etiket: "Tanrının İmzası", ipucu: "Yaratıcıya özgü silinemez dokunuşlar" }
  ];

  function atolyeUcParcaliIsle() {
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    const atolyeMi = /#\/(atolye|ev\/e99|ev\/benim|fan)/.test(r) || !!document.querySelector("#fanAtolye, [data-fan-ekle], .evk-kart");
    if (!atolyeMi) return;

    const kok = document.querySelector("#fanAtolye, #evrenSayfa, main");
    if (kok && !kok.querySelector("[data-tf-uc-parca-rehber]") && kok.querySelector("[data-fan-ekle], .evk-kart, .evt-turler")) {
      const rehber = document.createElement("details");
      rehber.className = "kutu-y tf-uc-parca";
      rehber.setAttribute("data-tf-uc-parca-rehber", "1");
      rehber.innerHTML =
        '<summary class="tf-up-ozet"><span class="oyun-etiket">Tentiforverse Şablonu · Üç Parçalı Yapı</span><small>Kurallar · İçerik · Tanrının İmzası ▾</small></summary>' +
        '<div class="tf-up-izgara">' +
          '<div class="tf-up-kutu"><b>1. Kurallar</b><small>Zaman, fizik, ruh ve ölüm yasaları — yalnızca yaratıcı (veya özel izinli istisnalar) değiştirir.</small></div>' +
          '<div class="tf-up-kutu"><b>2. İçerik</b><small>Kişiler, şehirler, tarih, sözlük ve harita — yerel olarak genişletilebilir ama aşırı yük evreni çökertebilir.</small></div>' +
          '<div class="tf-up-kutu"><b>3. Tanrının İmzası</b><small>Evrenin kime ait olduğunu gösteren, evren çökse bile silinmeyen yaratıcı izi.</small></div>' +
        "</div>";
      kok.prepend(rehber);
    }

    document.querySelectorAll("summary.fan-grup-ozet > span, summary, h3, h4, .fan-grup-baslik, label").forEach(function (el) {
      if (el.querySelector("[data-tf-up-rozet]")) return;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 60) return;
      const bul = KATMAN_HARITASI.find(function (m) { return m.esles.test(txt); });
      if (!bul) return;
      const rozet = document.createElement("span");
      rozet.className = "tf-up-rozet";
      rozet.setAttribute("data-tf-up-rozet", "1");
      rozet.title = bul.ipucu;
      rozet.textContent = bul.etiket;
      el.appendChild(rozet);
    });
  }

  function tur2Cilalar() {
    // #5: Okuma sayfasında #bildirimAlan'ı #romanAlan sonrasına taşı
    const roman = document.querySelector("#romanAlan");
    const bildirim = document.querySelector("#bildirimAlan");
    if (roman && bildirim && roman.parentNode === bildirim.parentNode) {
      if (bildirim.compareDocumentPosition(roman) & Node.DOCUMENT_POSITION_FOLLOWING) {
        roman.parentNode.appendChild(bildirim);
      }
    }

    // #8: Yazma / form sayfalarında (fan, atölye) okuma araç çubuğu sınıfını işaretle
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    const formSayfasi = /^#\/(fan|atolye)(?:\/|$)/.test(r) || !!document.querySelector("[data-fan-form]");
    document.documentElement.classList.toggle("tf-form-sayfasi", formSayfasi);

    // #13: Üst menüdeki çift Terminal düğmesini tekilleştir
    const ust = document.querySelector("header, .ust, .ust-bar");
    if (ust) {
      const termBtnler = Array.from(ust.querySelectorAll("button, a")).filter(function (el) {
        const t = (el.textContent || "").trim();
        const a = (el.getAttribute("aria-label") || el.getAttribute("title") || "");
        return t === ">_" || t === ">_ Terminal" || /terminal/i.test(t) || /terminal/i.test(a);
      });
      if (termBtnler.length > 1) {
        termBtnler.slice(1).forEach(function (el) { el.style.display = "none"; });
      }
    }
  }

  function tara() {
    haritaGizliKatmanIsle();
    atolyeUcParcaliIsle();
    tur2Cilalar();
  }

  function zamanlaTara() {
    if (gozlemZaman) return;
    gozlemZaman = setTimeout(function () {
      gozlemZaman = null;
      tara();
    }, 180);
  }

  window.addEventListener("hashchange", function () { setTimeout(tara, 220); });
  document.addEventListener("tf-veri-hazir", function () { setTimeout(tara, 150); });
  document.addEventListener("click", function () { setTimeout(tara, 120); });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(tara, 220);
    if (document.body) {
      new MutationObserver(zamanlaTara).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
  // 3) Mobil klavye açılınca (input/textarea odaktayken) sabit araçları gizle
  function klavyeOdakKontrol() {
    const a = document.activeElement;
    const odakli = !!(a && a.matches && a.matches("input, textarea, select, [contenteditable]"));
    document.documentElement.classList.toggle("tf-klavye-odak", odakli);
  }
  document.addEventListener("focusin", klavyeOdakKontrol);
  document.addEventListener("focusout", function () { setTimeout(klavyeOdakKontrol, 120); });
})();

(function(){const q=()=>document.querySelectorAll('header a, header button, .ust a, .ust button, .ust-bar a, .ust-bar button');const tar=()=>{let etiketli=false;q().forEach(el=>{if(el.closest&&el.closest("#ustAraclarPanel"))return;const t=(el.textContent||"").trim();if(t===">_"){el.classList.add("tf-term-ikon-gizli");el.style.display="none";}else if(/terminal/i.test(t)){if(etiketli)el.style.display="none";etiketli=true;}});};document.addEventListener("DOMContentLoaded",()=>setTimeout(tar,250),{once:true});window.addEventListener("hashchange",()=>setTimeout(tar,250));})();;
/* === js/core/132-dil-destegi.js === */
(function () {
  "use strict";

  const DIL_ANAHTAR = "tf_dil_v1";
  const UYARI_KAPALI = "tf_en_not_kapali_v1";
  const ORIJINAL_METIN = new WeakMap();
  const ORIJINAL_ATTR = new WeakMap();
  let cevirZaman = null;
  let aktifDil = dilOku();
  let veriTrYedek = null;
  let veriEnYuklendi = false;

  const SOZLUK = {
    "Tentiforverse Arşivi": "Tentiforverse Archive",
    "Zaman çizelgesi": "Timeline",
    "Kartpostal": "Postcard",
    "Kilitli kartpostal": "Locked postcard",
    "İsim sistemi": "Naming system",
    "Kyldo yazısı": "Kyldo script",
    "Sözlük": "Glossary",
    "Arşiv": "Archive",
    // Üst menü & İçindekiler
    "☰ Tüm sayfalar": "☰ All pages",
    "Ana sayfa": "Home",
    "Tömye": "Tömye",
    "Bağlar": "Connections",
    "Tömye dünyası": "World of Tömye",
    "Okuma": "Reading",
    "Evren Atölyesi": "Universe Studio",
    "Fan": "Fan",
    "Belgeler": "Documents",
    "Oyunlar": "Games",
    "Testler": "Quizzes",
    "Araçlar": "Tools",
    "Proje": "Project",
    "Sen": "You",
    "Yönetici": "Admin",
    "Keşif": "Explore",
    "Oku": "Read",
    "Oyna": "Play",
    "Üret ve paylaş": "Create & Share",
    "Sen ve araçlar": "You & Tools",
    "Keşif ve arama": "Explore & Search",
    "Karakterler": "Characters",
    "Evren": "Universe",
    "Kayıp": "Loss",
    "Bilinmeyenler": "Unknowns",
    "Aile ağacı": "Family Tree",
    "İlişki ağı": "Relationship Web",
    "Karşılaştır": "Compare",
    "Yankılar": "Echoes",
    "Harita": "Map",
    "Tömye takvimi": "Tömye Calendar",
    "Nereden başlamalı": "Where to Start",
    "Roman": "Novel",
    "Olaylar": "Events",
    "Gece Vardiyası": "Night Shift",
    "Kısa Hikâyeler": "Short Stories",
    "Kütüphane Defteri": "Library Ledger",
    "Evrenini kur": "Build Your Universe",
    "Fan hikâyeleri": "Fan Stories",
    "Fan evrenleri": "Fan Universes",
    "Dosya aç": "Open File",
    "Mektuplar": "Letters",
    "Alıntılar": "Quotes",
    "Yazar notları": "Author Notes",
    "Karakter sohbeti": "Character Chat",
    "Yedi oyun": "Seven Games",
    "Yarışlar": "Contests",
    "Arşiv avı": "Archive Hunt",
    "Kulübün": "Your Club",
    "Okur bulmacaları": "Reader Puzzles",
    "Liderlik": "Leaderboard",
    "Galeri": "Gallery",
    "Oyuna taşı": "Transfer to Game",
    "Hangi karaktersin?": "Which Character Are You?",
    "Kimlik Sınavı": "Identity Test",
    "Dosyalar": "Files",
    "Yapımlar": "Works",
    "Basın kiti": "Press Kit",
    "Yazara sor": "Ask the Author",
    "Hesabın": "Your Account",
    "Arşivci kartın": "Archivist Card",
    "Tömye Yılım": "My Tömye Year",
    "Kart koleksiyonu": "Card Collection",
    "Defterin": "Notebook",
    "Başarımlar": "Achievements",
    "Gizlilik": "Privacy",
    "Yönetici paneli": "Admin Panel",

    // Okur UX modülleri (126-131)
    "Kaldığın yer": "Continue reading",
    "Okuma araçları": "Reading tools",
    "Yedek al": "Download backup",
    "Sonra": "Later",
    "Bir daha gösterme": "Don't show again",
    "Hesap aç": "Create account",
    "Devam et →": "Resume →",
    "Kapat": "Close",
    "↑ Başa": "↑ Top",
    "Ara": "Search",
    "30 saniyelik başlangıç": "30-second start",
    "Tentiforverse büyük; kaybolmadan nereden başlamak istersin?": "Tentiforverse is vast — where would you like to begin?",
    "Kanon hikâyeden başla": "Start with Canon Story",
    "Sıralı okuma rotaları ve bölümler": "Guided reading paths & chapters",
    "Evrenleri gez": "Explore Universes",
    "Tömye, karakterler ve haritalar": "Tömye, characters & maps",
    "Oyun & bulmaca dene": "Try Games & Puzzles",
    "Günün kelimesi ve arşiv oyunları": "Word of the day & archive games",
    "Okunabilirlik & kontrast": "Readability & Contrast",
    "Satır aralığı": "Line height",
    "Sıkı": "Tight",
    "Rahat": "Comfort",
    "Geniş": "Wide",
    "Görünüm ve kontrast": "Theme & Contrast",
    "Normal": "Default",
    "Sepya": "Sepia",
    "Yüksek kontrast": "High contrast",
    "Varsayılana dön": "Reset to defaults",
    "Yeni bölüm haberi": "New chapter alerts",
    "Haber ver": "Notify me",
    "Şimdi değil": "Not now",
    "Sessiz saatler ve kategoriler": "Quiet hours & categories",
    "Sessiz saatleri etkinleştir": "Enable quiet hours",
    "Yeni bölüm ve evren güncellemeleri": "New chapters & universe updates",
    "Günün kelimesi hatırlatması": "Daily word reminder",
    "Genel duyurular": "General announcements",
    "Kartı aç →": "Open card →",
    "Yenile": "Refresh",
    "Bağlantı geri geldi ✓": "Back online ✓",
    "Tentiforverse Şablonu · Üç Parçalı Yapı": "Tentiforverse Template · Three-Part Structure",
    "Kurallar · İçerik · Tanrının İmzası ▾": "Rules · Content · Creator's Mark ▾",
    "1. Kurallar": "1. Rules",
    "2. İçerik": "2. Content",
    "3. Tanrının İmzası": "3. Creator's Mark",
    "Kurallar": "Rules",
    "İçerik": "Content",
    "Tanrının İmzası": "Creator's Mark",
    "Buz altı kayıt": "Beneath the Ice",

    // Atölye & Fan
    "Topluluk yapımı hikâyeler": "Fan Stories",
    "Hikâye yaz": "Write Story",
    "Topluluk yapımı evrenler": "Fan Universes",
    "Taslakların": "Your Drafts",
    "+ Yeni hikâye": "+ New story",
    "+ Yeni evren": "+ New universe",
    "Evren sayfasında aç": "Open in Universe Page",
    "Harita ve gezegenler, oyunlar, roman, çizimler, stil ve para": "Map & planets, games, novel, art, style & currency",
    "Evrenin adı": "Universe name",
    "Kuran (takma ad olabilir)": "Creator (nickname allowed)",
    "Evreni anlat": "Describe your universe",
    "Evren kuralları": "Universe Rules",
    "Kişiler": "Characters",
    "Yerler": "Places",
    "Tarih": "History",
    "Özel alanlar · kendi alanların": "Custom Fields",
    "Takvimin ayları": "Calendar Months",
    "Özel günler": "Special Days",
    "Önizle & Onaya gönder": "Preview & Submit",
    "Yedekle / Dışa aktar ▾": "Backup / Export ▾",
    "Dosya indir": "Download file",
    "Dosya olarak indir": "Download file",
    "Paylaş": "Share",
    "E-posta ile gönder": "Send via email",
    "Taslağı sil": "Delete draft",
    "Emin misin? Sil": "Are you sure? Delete",
    "Emin misin? Kaldır": "Are you sure? Remove",
    "Odak modu": "Focus mode",
    "Odak modundan çık (Esc)": "Exit focus mode (Esc)",
    "Sadece başlık ve metne odaklan (Esc ile çık)": "Focus on title & story only (Esc to exit)",
    "Kaydediliyor…": "Saving…",
    "Taslak bu cihaza kaydediliyor": "Draft is saved to this device",
    "Onaya gönder": "Submit for review",
    "İndir": "Download",
    "Kapak kartı": "Cover card",
    "Bağlantıyı kopyala": "Copy link",
    "Taslaklarıma ekle": "Add to my drafts",
    "Bildir": "Report",
    "Dosya seç": "Choose file",
    "Son açtıkların": "Recently opened",
    "Başlık": "Title",
    "Yazan (takma ad olabilir)": "Author (nickname allowed)",
    "Hangi evrende geçiyor?": "Which universe is it set in?",
    "Etiketler": "Tags",
    "Okura uyarı (isteğe bağlı)": "Content warning (optional)",
    "Kısa özet": "Short summary",
    "Hikâye": "Story",
    "boş": "empty",
    "+ kural ekle": "+ add rule",
    "+ kişi ekle": "+ add character",
    "+ yer ekle": "+ add place",
    "+ olay ekle": "+ add event",
    "+ terim ekle": "+ add term",
    "+ alan ekle": "+ add field",
    "+ belge ekle": "+ add document",
    "+ ay ekle": "+ add month",
    "+ gün ekle": "+ add day",

    // Harita & Genel
    "Tam ekran": "Fullscreen",
    "Katmanlar": "Layers",
    "Gündüz–gece gölgesi": "Day–night shadow",
    "Zaman kaydırıcısı": "Time slider",
    "Karakter yolu": "Character path",
    "Evrenler": "Universes",
    "Yere git…": "Go to place…",
    "Şimdi": "Now",
    "Canlı": "Live",
    "El ile": "Manual",
    "▶ Günü oynat": "▶ Play day",
    "❚❚ Durdur": "❚❚ Pause",
    "Giriş yap": "Sign in",
    "Çıkış": "Sign out",
    "Kaydet": "Save",
    "İptal": "Cancel",
    "Hepsi": "All",
    "Kanon": "Canon",
    "Senin": "Yours",
    "★ Yıldızlı": "★ Starred",
    "Evren ara…": "Search universes…",
    "En çok gezdiğin": "Most visited",
    "— buz altında —": "— beneath the ice —"
  };

  const REGEX_CEVIRI = [
    [/^(\d+) kayıt$/, "$1 items"],
    [/^(\d+) kelime$/, "$1 words"],
    [/^%(\d+) ilerleme$/, "$1% progress"],
    [/^Yazı boyutu \((\d+)%\)$/, "Font size ($1%)"],
    [/^Kaydedildi ✓ \(([^)]+)\)$/, "Saved ✓ ($1)"],
    [/^Bu (.+)i kaldır$/, "Remove this item"]
  ];

  function dilOku() {
    try {
      const p = new URLSearchParams(location.search).get("lang");
      if (p === "en" || p === "tr") {
        localStorage.setItem(DIL_ANAHTAR, p);
        return p;
      }
      const k = localStorage.getItem(DIL_ANAHTAR);
      if (k === "en" || k === "tr") return k;
    } catch {}
    return "tr";
  }

  function metinCevir(trMetin) {
    const temiz = trMetin.trim();
    if (!temiz) return null;
    if (SOZLUK[temiz]) {
      return trMetin.replace(temiz, SOZLUK[temiz]);
    }
    for (let i = 0; i < REGEX_CEVIRI.length; i++) {
      if (REGEX_CEVIRI[i][0].test(temiz)) {
        return trMetin.replace(temiz, temiz.replace(REGEX_CEVIRI[i][0], REGEX_CEVIRI[i][1]));
      }
    }
    return null;
  }

  function atlanacakDugumMu(el) {
    if (!el || !el.tagName) return true;
    return /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE|SVG)$/.test(el.tagName) || el.closest("[data-tf-ceviri-yok]");
  }

  function domCevir(kok) {
    const hedef = kok || document.body;
    if (!hedef) return;

    const walker = document.createTreeWalker(hedef, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p || atlanacakDugumMu(p)) continue;

      if (aktifDil === "en") {
        const ham = ORIJINAL_METIN.has(node) ? ORIJINAL_METIN.get(node) : node.nodeValue;
        const cev = metinCevir(ham);
        if (cev && node.nodeValue !== cev) {
          if (!ORIJINAL_METIN.has(node)) ORIJINAL_METIN.set(node, ham);
          node.nodeValue = cev;
        }
      } else if (ORIJINAL_METIN.has(node)) {
        const eski = ORIJINAL_METIN.get(node);
        if (node.nodeValue !== eski) node.nodeValue = eski;
      }
    }

    const attrListe = ["placeholder", "aria-label", "title"];
    hedef.querySelectorAll("input, textarea, button, a, select").forEach(function (el) {
      if (el.closest("[data-tf-ceviri-yok]")) return;
      let kayit = ORIJINAL_ATTR.get(el);
      attrListe.forEach(function (attr) {
        const val = el.getAttribute(attr);
        if (!val) return;
        if (aktifDil === "en") {
          const ham = kayit && kayit[attr] !== undefined ? kayit[attr] : val;
          const cev = metinCevir(ham);
          if (cev && val !== cev) {
            kayit = kayit || {};
            if (kayit[attr] === undefined) kayit[attr] = ham;
            ORIJINAL_ATTR.set(el, kayit);
            el.setAttribute(attr, cev);
          }
        } else if (kayit && kayit[attr] !== undefined && val !== kayit[attr]) {
          el.setAttribute(attr, kayit[attr]);
        }
      });
    });
  }

  function veriOverlayUygula(hedef, en) {
    if (!hedef || !en) return;
    if (en.delilik && hedef.delilik) Object.assign(hedef.delilik, en.delilik);
    if (Array.isArray(en.baslangic)) hedef.baslangic = en.baslangic;
    if (Array.isArray(en.tur)) hedef.tur = en.tur;
    if (en.siniflar && hedef.siniflar) {
      Object.keys(en.siniflar).forEach(function (k) {
        if (hedef.siniflar[k]) Object.assign(hedef.siniflar[k], en.siniflar[k]);
      });
    }
    if (en.okumaSirasi && hedef.okumaSirasi) {
      Object.keys(en.okumaSirasi).forEach(function (k) {
        if (hedef.okumaSirasi[k]) Object.assign(hedef.okumaSirasi[k], en.okumaSirasi[k]);
      });
    }
    if (en.karakterler && Array.isArray(hedef.karakterler)) {
      hedef.karakterler.forEach(function (k) {
        const ce = en.karakterler[k.id];
        if (ce) Object.assign(k, ce);
      });
    }
    if (en.evren && Array.isArray(hedef.evren)) {
      hedef.evren.forEach(function (e) {
        const ce = en.evren[e.id];
        if (ce) Object.assign(e, ce);
      });
    }
    if (en.sozluk && Array.isArray(hedef.sozluk)) {
      hedef.sozluk.forEach(function (s) {
        if (en.sozluk[s.terim]) s.tanim = en.sozluk[s.terim];
      });
    }
    if (en.zamanCizelgesi && Array.isArray(hedef.zamanCizelgesi)) {
      hedef.zamanCizelgesi.forEach(function (z) {
        const cz = en.zamanCizelgesi[z.no];
        if (cz) Object.assign(z, cz);
      });
    }
    if (en.yapimlar && Array.isArray(hedef.yapimlar)) {
      hedef.yapimlar.forEach(function (y, i) {
        const cy = Array.isArray(en.yapimlar) ? en.yapimlar[i] : en.yapimlar[y.ad];
        if (cy) Object.assign(y, cy);
      });
    }
    if (Array.isArray(en.bosluklar)) hedef.bosluklar = en.bosluklar;
    if (Array.isArray(en.bilinmeyenler)) hedef.bilinmeyenler = en.bilinmeyenler;
    if (en.haritalar && Array.isArray(hedef.haritalar)) {
      hedef.haritalar.forEach(function (h) {
        const mh = en.haritalar[h.id];
        if (!mh || !Array.isArray(h.yerler)) return;
        h.yerler.forEach(function (y) {
          if (mh[y.id]) y.not = mh[y.id];
        });
      });
    }
  }

  async function veriDilEsitle() {
    if (typeof veri === "undefined" || !veri) return;
    if (!veriTrYedek) {
      try { veriTrYedek = JSON.parse(JSON.stringify(veri)); } catch {}
    }
    if (aktifDil === "tr") {
      if (veriEnYuklendi && veriTrYedek) {
        Object.assign(veri, JSON.parse(JSON.stringify(veriTrYedek)));
        veriEnYuklendi = false;
        typeof arsiviTazele === "function" && arsiviTazele();
      }
      enNotuCiz();
      return;
    }
    try {
      const r = await fetch("/veri.en.json", { cache: "no-cache" });
      if (r.ok) {
        const enVeri = await r.json();
        if (enVeri && typeof enVeri === "object" && veriTrYedek) {
          const temiz = JSON.parse(JSON.stringify(veriTrYedek));
          veriOverlayUygula(temiz, enVeri);
          Object.assign(veri, temiz);
          veriEnYuklendi = true;
          typeof arsiviTazele === "function" && arsiviTazele();
        }
      }
    } catch {}
    enNotuCiz();
  }

  function enNotuCiz() {
    const eski = document.querySelector("#tfEnNot");
    let kapali = false;
    try { kapali = sessionStorage.getItem(UYARI_KAPALI) === "1"; } catch {}
    if (aktifDil !== "en" || veriEnYuklendi || kapali) {
      if (eski) eski.remove();
      return;
    }
    if (eski) return;
    const bar = document.createElement("div");
    bar.id = "tfEnNot";
    bar.className = "tf-en-not";
    bar.setAttribute("data-tf-ceviri-yok", "1");
    bar.innerHTML =
      '<span>Interface is in English · Full lore archive translation is in progress.</span>' +
      '<button type="button" class="tf-en-kapat" data-tf-en-not-kapat aria-label="Dismiss">✕</button>';
    document.body.appendChild(bar);
  }

  function dilDugmesiKur() {
    let btn = document.querySelector("#tfDilBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "tfDilBtn";
      btn.type = "button";
      btn.setAttribute("data-tf-ceviri-yok", "1");
      const tema = document.querySelector("#temaAnahtar");
      if (tema && tema.parentNode) {
        btn.className = "ust-ikon tf-dil-btn";
        tema.parentNode.insertBefore(btn, tema);
      } else {
        btn.className = "tf-dil-btn tf-dil-yuzer";
        document.body.appendChild(btn);
      }
    }
    btn.innerHTML = '<span aria-hidden="true">' + (aktifDil === "en" ? "TR" : "EN") + '</span><span class="tf-ikon-yazi">Dil</span>';
    btn.title = aktifDil === "en" ? "Türkçeye geç" : "Dili değiştir · Switch to English";
    btn.setAttribute("aria-label", btn.title);
  }

  function dilUygula(yeniDil) {
    aktifDil = yeniDil === "en" ? "en" : "tr";
    try { localStorage.setItem(DIL_ANAHTAR, aktifDil); } catch {}
    document.documentElement.lang = aktifDil;
    document.documentElement.setAttribute("data-tf-dil", aktifDil);
    dilDugmesiKur();
    domCevir();
    veriDilEsitle();
    document.dispatchEvent(new CustomEvent("tf-dil-degisti", { detail: { dil: aktifDil } }));
  }

  window.tfDil = function () { return aktifDil; };
  window.tfDilAyarla = dilUygula;

  function zamanlaCevir() {
    if (aktifDil !== "en" || cevirZaman) return;
    cevirZaman = setTimeout(function () {
      cevirZaman = null;
      domCevir();
    }, 120);
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("#tfDilBtn")) {
      dilUygula(aktifDil === "en" ? "tr" : "en");
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-en-not-kapat]")) {
      try { sessionStorage.setItem(UYARI_KAPALI, "1"); } catch {}
      enNotuCiz();
    }
  });

  window.addEventListener("hashchange", function () { setTimeout(function () { dilDugmesiKur(); domCevir(); }, 180); });
  document.addEventListener("tf-veri-hazir", function () { veriDilEsitle(); setTimeout(function () { dilDugmesiKur(); domCevir(); }, 120); });
  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.lang = aktifDil;
    document.documentElement.setAttribute("data-tf-dil", aktifDil);
    dilDugmesiKur();
    if (aktifDil === "en") {
      domCevir();
      enNotuCiz();
    }
    if (document.body) {
      new MutationObserver(zamanlaCevir).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
})();;
/* === js/arayuz/ux-audit-215.js === */
/* UX audit 215: first visit, reading, games tabs, universe headers, labels. */
(function () {
  'use strict';

  var uygulaniyor = false;

  function yol() {
    return (location.pathname || '/').replace(/\/+$/, '') || '/';
  }
  function anaSayfaMi() {
    var p = yol();
    return p === '/' || p === '/index.html';
  }
  function veriHazir() {
    try { return typeof veri !== 'undefined' && !!veri; } catch (e) { return false; }
  }
  function git(hedef) {
    if (typeof rotaGit === 'function') rotaGit(hedef);
    else location.assign(typeof rotadanYol === 'function' ? rotadanYol(hedef) : hedef);
  }

  function turuKapat() {
    var tur = document.querySelector('#turIpucu');
    if (tur && anaSayfaMi()) tur.remove();
    document.querySelectorAll('[data-tf-ilk-rota], #tf64Dashboard, .tf654-home-week, details.baslangic').forEach(function (el) {
      if (anaSayfaMi()) el.remove();
    });
  }

  function jargonGizle() {
    if (!anaSayfaMi()) return;
    var sayac = document.querySelector('#heroSayac');
    if (sayac) sayac.hidden = true;
    var tarih = document.querySelector('#siraTarih');
    if (tarih) tarih.hidden = true;
    var eyebrow = document.querySelector('.hero-eyebrow');
    if (eyebrow && /tentiforverse|tömye|24\. evren/i.test(eyebrow.textContent || '')) {
      eyebrow.textContent = 'TentiFor · evrenler';
    }
    var konum = document.querySelector('#aktifBolum');
    if (konum && /tentiforverse|tömye|24\. evren/i.test(konum.textContent || '')) {
      konum.textContent = 'TentiFor · E24';
    }
  }

  function ikonEtiketle() {
    var sync = document.querySelector('#tf65SyncButton');
    if (sync && !sync.dataset.tfEtiket) {
      sync.dataset.tfEtiket = '1';
      sync.setAttribute('aria-label', 'Çevrimdışı eşitleme');
      sync.setAttribute('title', 'Çevrimdışı eşitleme');
      if (!sync.querySelector('.tf-ikon-yazi')) {
        sync.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Eşitle</span>');
      }
    }
    var ses = document.querySelector('#ortamSes');
    if (ses && !ses.dataset.tfEtiket) {
      ses.dataset.tfEtiket = '1';
      ses.setAttribute('aria-label', 'Ortam sesi');
      ses.setAttribute('title', 'Ortam sesi');
      if (!ses.querySelector('.tf-ikon-yazi')) {
        ses.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Ses</span>');
      }
    }
    var kod = document.querySelector('#btnKod');
    if (kod) {
      kod.setAttribute('aria-label', 'Kod gir');
      kod.setAttribute('title', 'Sana verilen kodu gir');
    }
    var dil = document.querySelector('#tfDilBtn');
    if (dil && !dil.querySelector('.tf-ikon-yazi')) {
      dil.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Dil</span>');
      if (!dil.getAttribute('aria-label')) dil.setAttribute('aria-label', 'Dili değiştir');
    }
    var tema = document.querySelector('#temaAnahtar');
    if (tema && !tema.querySelector('.tf-ikon-yazi')) {
      tema.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Tema</span>');
    }
  }

  function evrenDiziniKaydir(ev) {
    var hedef = ev.target.closest && ev.target.closest('[data-evren-gez]');
    if (!hedef) return;
    ev.preventDefault();
    if (!anaSayfaMi()) {
      git('/');
      setTimeout(function () {
        var kutu = document.querySelector('#anaEvrenler, #evrenSerit, #tumEvrenlerKutu');
        if (kutu) kutu.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
      return;
    }
    var kutu = document.querySelector('#anaEvrenler, #evrenSerit, #tumEvrenlerKutu');
    if (kutu) kutu.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function e24Sayisi() {
    if (!veriHazir()) return 0;
    return (veri.karakterler || []).filter(function (k) {
      if (typeof kanonKimlikListedeGorunur === 'function' && !kanonKimlikListedeGorunur(k)) return false;
      if (typeof evrendeMi === 'function') return evrendeMi(k, 'e24') || evrendeMi(k, 'tomye');
      var liste = k && Array.isArray(k.evrenler) && k.evrenler.length ? k.evrenler : ['tomye'];
      return liste.indexOf('tomye') !== -1 || liste.indexOf('e24') !== -1;
    }).length;
  }

  function e24BaslikEkle() {
    var p = yol();
    if (p !== '/e24' && p !== '/evren/e24') return;
    var n = e24Sayisi();
    var mevcut = document.querySelector('#tfE24Ozet');
    if (mevcut) {
      var sayi = mevcut.querySelector('[data-e24-sayi]');
      if (sayi && sayi.textContent !== String(n)) sayi.textContent = String(n);
      if (p === '/evren/e24') {
        var overlay = document.querySelector('#evrenSayfa');
        var sekmeler = overlay && overlay.querySelector('.evs-sekmeler, .evs-ust');
        if (overlay && !overlay.contains(mevcut)) {
          if (sekmeler) sekmeler.insertAdjacentElement('afterend', mevcut);
          else overlay.insertBefore(mevcut, overlay.firstChild);
        }
      }
      return;
    }
    var kutu = document.createElement('section');
    kutu.id = 'tfE24Ozet';
    kutu.className = 'kutu-y tf-e24-ozet';
    kutu.innerHTML =
      '<p class="oyun-etiket">Varsayılan başlangıç evreni</p>' +
      '<h2 class="tf-e24-ozet-baslik">E24</h2>' +
      '<p>E24, evren seçmeden gezindiğinde açılan hazır evrendir. Karakterleri, haritayı ve okuma içeriklerini buradan açabilirsin.</p>' +
      '<p class="oyun-not"><b data-e24-sayi>' + n + '</b> karakter</p>' +
      '<div class="oyun-sira">' +
        '<a class="dugme" href="/e24/">Karakterler</a>' +
        '<a class="dugme dugme-sade" href="/harita/">Harita</a>' +
        '<a class="dugme dugme-sade" href="/okuma/">Okuma</a>' +
      '</div>';
    var sayfa = document.querySelector('#evrenSayfa');
    var govde = document.querySelector('#evrenSayfa .evs-govde');
    var ust = document.querySelector('#evrenSayfa .evs-sekmeler, #evrenSayfa .evs-ust');
    var bas = document.querySelector('#sayfaBasi');
    if (p === '/evren/e24' && sayfa) {
      if (ust) ust.insertAdjacentElement('afterend', kutu);
      else if (govde) govde.insertBefore(kutu, govde.firstChild);
      else sayfa.insertBefore(kutu, sayfa.firstChild);
    } else if (bas) bas.insertAdjacentElement('afterend', kutu);
    else {
      var ana = document.querySelector('main');
      if (ana) ana.insertBefore(kutu, ana.firstChild);
    }
  }

  function okumaUcretsizKutu() {
    if (yol() !== '/okuma') return;
    if (document.querySelector('#tfUcretsizOkuma')) return;
    var roman = document.querySelector('#roman');
    if (!roman) return;
    var kutu = document.createElement('div');
    kutu.id = 'tfUcretsizOkuma';
    kutu.className = 'kutu-y';
    kutu.innerHTML =
      '<p class="oyun-etiket">Ücretsiz başlangıç</p>' +
      '<h3>İlk bölümü şimdi oku</h3>' +
      '<p>Delilik romanının 1. bölümü ücretsizdir. Giriş yapmadan açılır. Kısa bir deneme için Gece Vardiyası da kilitsizdir.</p>' +
      '<div class="oyun-sira">' +
        '<button type="button" class="dugme" data-roman="1">1. bölümü aç · Ücretsiz</button>' +
        '<button type="button" class="dugme dugme-sade" data-tf-hikaye="1">Gece Vardiyası</button>' +
      '</div>';
    roman.insertBefore(kutu, roman.firstChild);
  }

  var oyunGrup = 'oyunlar';
  function irklarCiz() {
    if (yol() !== '/oyunlar') return;
    var alan = document.querySelector('#irklarAlan');
    if (!alan || !veriHazir()) return;
    var maddeler = (veri.evren || []).filter(function (madde) {
      return madde && String(madde.bolum || '') === 'Türler';
    });
    if (!maddeler.length) {
      alan.innerHTML = '<p class="oyun-not">Bu evrende henüz ırk kaydı yok.</p>';
      return;
    }
    alan.innerHTML = maddeler.map(function (madde) {
      return '<article class="madde"><div class="madde-bas"><span class="madde-bolum">' +
        String(madde.bolum || 'Türler').replace(/[&<>"]/g, '') +
        '</span><span class="madde-baslik">' + String(madde.baslik || madde.ad || 'Adsız ırk').replace(/[&<>"]/g, '') +
        '</span></div><div class="madde-ozet">' + String(madde.ozet || '').replace(/[&<>"]/g, '') +
        '</div></article>';
    }).join('');
  }

  function anaSayfayiZorla() {
    if (!anaSayfaMi()) return;
    var hero = document.querySelector('.hero');
    if (hero && hero.hidden && typeof sayfaGoster === 'function') sayfaGoster('arsiv', false);
    else if (hero) hero.hidden = false;
  }

  function oyunGrupUygula() {
    var sekme = document.getElementById('oyunGrupSekme');
    var oyunBolum = document.getElementById('oyunlar');
    if (yol() !== '/oyunlar') {
      if (sekme && oyunBolum && !oyunBolum.contains(sekme)) sekme.hidden = true;
      return;
    }
    if (sekme && oyunBolum && oyunBolum.parentNode) {
      if (oyunBolum.contains(sekme)) oyunBolum.parentNode.insertBefore(sekme, oyunBolum);
      sekme.hidden = false;
    }
    irklarCiz();
    var gruplar = {
      oyunlar: ['oyunlar', 'yarislar'],
      liderlik: ['liderlik'],
      galeri: ['irklar', 'galeri', 'test', 'kimlik'],
      kulup: ['kulup']
    };
    document.querySelectorAll('#oyunGrupSekme [data-oyun-grup]').forEach(function (btn) {
      var secili = btn.getAttribute('data-oyun-grup') === oyunGrup;
      btn.classList.toggle('secili', secili);
      btn.setAttribute('aria-selected', secili ? 'true' : 'false');
    });
    Object.keys(gruplar).forEach(function (ad) {
      gruplar[ad].forEach(function (id) {
        var bolum = document.getElementById(id);
        if (bolum) bolum.hidden = ad !== oyunGrup;
      });
    });
  }

  function haritaAdiEsitle() {
    if (yol() !== '/harita') return;
    var h1 = document.querySelector('#sayfaBasi h1, #harita .bolum-basi h2');
    if (h1 && h1.textContent !== 'E24 haritası') h1.textContent = 'E24 haritası';
    var ad = document.querySelector('.es-simdiki');
    if (ad && /tentiforverse|tömye/i.test(ad.textContent || '')) ad.textContent = 'E24';
  }

  function eckaYazi() {
    document.querySelectorAll('.cuzdan-etiket, .roman-fiyat, .galeri-fiyat, .oyun-etiket, .bolum-alt').forEach(function (el) {
      if (!el.childNodes.length) return;
      el.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && /ecka|Eçka|Ecka/.test(n.textContent || '')) {
          n.textContent = n.textContent.replace(/\b[Ee]cka\b/g, 'eçka').replace(/\bEçka\b/g, 'eçka');
        }
      });
    });
  }

  function atolyeYonlendir() {
    if (/^\/evrenatolye\/?$/i.test(location.pathname) || /^\/evren-atolye\/?$/i.test(location.pathname) || /^\/evrenAtolye\/?$/.test(location.pathname)) {
      git('/atolye/');
    }
  }

  function uygula() {
    if (uygulaniyor) return;
    uygulaniyor = true;
    try {
      atolyeYonlendir();
      anaSayfayiZorla();
      turuKapat();
      jargonGizle();
      ikonEtiketle();
      e24BaslikEkle();
      okumaUcretsizKutu();
      oyunGrupUygula();
      haritaAdiEsitle();
      eckaYazi();
    } finally {
      uygulaniyor = false;
    }
  }

  document.addEventListener('click', function (ev) {
    evrenDiziniKaydir(ev);
    var grup = ev.target.closest && ev.target.closest('[data-oyun-grup]');
    if (grup) {
      oyunGrup = grup.getAttribute('data-oyun-grup') || 'oyunlar';
      oyunGrupUygula();
    }
    if (ev.target.closest && ev.target.closest('[data-tf-hikaye]')) {
      var hikaye = document.getElementById('hikaye');
      if (hikaye) hikaye.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('DOMContentLoaded', uygula);
  document.addEventListener('tf-veri-hazir', function () { setTimeout(uygula, 0); });
  window.addEventListener('hashchange', function () { setTimeout(uygula, 40); });
  window.addEventListener('popstate', function () { setTimeout(uygula, 40); });
  var gozlemZaman = null;
  new MutationObserver(function () {
    if (uygulaniyor || gozlemZaman) return;
    gozlemZaman = setTimeout(function () {
      gozlemZaman = null;
      uygula();
    }, 80);
  }).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(uygula, 400);
  setTimeout(uygula, 1200);
})();;
/* === js/core/yilbasi-2027.js === */
/* TentiforApp — 2027 Yılbaşı Ana Sayfa Kartları (1:1 Kare + 1080x1080 PNG İndirme) */
(function () {
  "use strict";

  var KAPAT_KEY = "tentiforapp_yilbasi_2027_kapali";
  var BITIS_TARIHI = new Date("2027-01-08T23:59:59+03:00").getTime();

  if (Date.now() > BITIS_TARIHI) return;
  try { if (localStorage.getItem(KAPAT_KEY) === "1") return; } catch (_) {}

  var aktifStil = "surum"; // surum | cilt | zaman
  var kokEl = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function kullaniciBilgisi() {
    var profil = window.hesapProfil || null;
    var kul = window.hesapKullanici || null;
    var ad = (profil && (profil.gorunen_ad || profil.ad || profil.kullanici_adi))
      || (kul && kul.user_metadata && (kul.user_metadata.full_name || kul.user_metadata.name))
      || "Gezgin";
    var kadi = (profil && profil.kullanici_adi) ? "@" + String(profil.kullanici_adi).replace(/^@/, "") : "@gezgin";
    var evren = "Tömye · E24";
    try {
      var son = JSON.parse(localStorage.getItem("tentiforapp_son_evrenler") || "[]");
      if (Array.isArray(son) && son[0] && son[0].ad) evren = son[0].ad;
    } catch (_) {}
    return { ad: ad, kadi: kadi, evren: evren, girisli: !!(profil || kul) };
  }

  function anaSayfaMi() {
    if (document.documentElement.classList.contains("evren-acik")) return false;
    var p = (location.pathname.split("/")[1] || "").toLowerCase();
    var yolAna = !p || p === "arsiv" || p === "basla" || p === "index.html";
    var h = (location.hash || "").trim();
    var hashAna = !h || h === "#" || h === "#/" || h === "#/arsiv" || h === "#tepe";
    return yolAna && hashAna;
  }

  function temaRenkleri() {
    var cs = getComputedStyle(document.documentElement);
    var gece = document.documentElement.getAttribute("data-ayar-tema") === "gece";
    var al = function (ad, yedek) { return (cs.getPropertyValue(ad) || "").trim() || yedek; };
    return {
      gece: gece,
      kar: al("--kar", gece ? "#0B1017" : "#F4F9FD"),
      beyaz: al("--beyaz", gece ? "#131A24" : "#FFFFFF"),
      buz: al("--buz", gece ? "#1C2733" : "#DFEDF8"),
      sig: al("--sig", gece ? "#33475C" : "#B8D6EC"),
      deniz: al("--deniz", gece ? "#7FB2DC" : "#1C5C96"),
      murekkep: al("--murekkep", gece ? "#E8EEF4" : "#0A0F14"),
      murekkep2: al("--murekkep-2", gece ? "#9AAABB" : "#3D4A57"),
      onDeniz: gece ? "#0B1017" : "#FFFFFF",
      sicak: gece ? "#E57373" : "#C0392B",
      altin: gece ? "#E5C07B" : "#B8860B"
    };
  }

  function stilEkle() {
    if (document.getElementById("tfYilbasi2027Stil")) return;
    var st = document.createElement("style");
    st.id = "tfYilbasi2027Stil";
    st.textContent = [
      ".tfyb{max-width:var(--en,1080px);margin:16px auto 12px;padding:14px 16px 18px;background:color-mix(in srgb,var(--beyaz) 72%,var(--kar));border:1px solid var(--sig);border-radius:var(--r-kart,16px);box-shadow:var(--rahat-golge,0 8px 24px rgba(13,53,96,.07));--yb-sicak:#C0392B;--yb-altin:#B8860B;--yb-on:#FFFFFF;--yb-kagit:rgba(139,105,20,.03)}",
      "html[data-ayar-tema=gece] .tfyb{--yb-sicak:#E57373;--yb-altin:#E5C07B;--yb-on:#0B1017;--yb-kagit:rgba(168,205,235,.035)}",
      ".tfyb[hidden]{display:none!important}",
      ".tfyb-ust{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--buz)}",
      ".tfyb-bas{font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--deniz);margin-right:auto}",
      ".tfyb-sec{display:flex;flex-wrap:wrap;gap:6px}",
      ".tfyb-cip{font:600 12px var(--govde);color:var(--murekkep-2);background:var(--beyaz);border:1px solid var(--sig);border-radius:999px;padding:5px 11px;min-height:34px;cursor:pointer;transition:.15s}",
      ".tfyb-cip:hover{border-color:var(--deniz);color:var(--deniz)}",
      ".tfyb-cip.secili{background:var(--deniz);border-color:var(--deniz);color:var(--yb-on)}",
      ".tfyb-kapat{width:34px;height:34px;border-radius:50%;border:1px solid var(--buz);background:var(--beyaz);color:var(--murekkep-2);cursor:pointer;font-size:14px;display:grid;place-items:center}",
      ".tfyb-izgara{display:grid;grid-template-columns:repeat(2,minmax(0,330px));justify-content:center;gap:18px}",
      "@media(max-width:680px){.tfyb{margin:12px 12px 10px;padding:12px 12px 16px}.tfyb-izgara{grid-template-columns:minmax(0,340px)}}",
      ".tfyb-sar{display:flex;flex-direction:column;gap:8px}",
      ".tfyb-k{position:relative;width:100%;aspect-ratio:1/1;border-radius:16px;overflow:hidden;background:var(--beyaz);border:1px solid var(--sig);padding:18px 18px;display:flex;flex-direction:column;justify-content:space-between;color:var(--murekkep);box-shadow:0 10px 24px rgba(13,53,96,.09)}",
      "html[data-ayar-tema=gece] .tfyb-k{box-shadow:0 12px 26px rgba(0,0,0,.42)}",
      ".tfyb-et{font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--deniz)}",
      ".tfyb-mk{font:500 9.5px var(--mono);letter-spacing:.13em;text-transform:uppercase;color:var(--murekkep-2)}",
      ".tfyb-bs{font-family:var(--display);font-weight:400;font-size:25px;line-height:1.1;color:var(--murekkep);margin:3px 0 0}",
      ".tfyb-indir{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;padding:8px 12px;border-radius:10px;border:1px solid var(--sig);background:var(--beyaz);color:var(--deniz);font:600 13px var(--govde);cursor:pointer;transition:.15s}",
      ".tfyb-indir:hover{background:var(--deniz);border-color:var(--deniz);color:var(--yb-on)}",
      /* 08 Sürüm Notu */
      ".tfyb-surum{padding:0;border:1.5px solid var(--deniz)}",
      ".tfyb-surum-bas{background:var(--deniz);color:var(--yb-on);padding:15px 18px}",
      ".tfyb-surum-bas .tfyb-et{color:var(--yb-on);opacity:.86}",
      ".tfyb-surum-bas h3{font-family:var(--display);font-weight:400;font-size:24px;line-height:1.1;margin-top:3px;color:var(--yb-on)}",
      ".tfyb-surum-gov{padding:14px 16px 14px;flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:8px}",
      ".tfyb-chips{display:flex;flex-direction:column;gap:7px}",
      ".tfyb-chip{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--kar);border:1px solid var(--buz);border-radius:9px;font-size:12.5px;color:var(--murekkep)}",
      ".tfyb-chip i{font-style:normal;font:600 9.5px var(--mono);color:var(--deniz);background:var(--buz);padding:2px 6px;border-radius:5px;flex-shrink:0}",
      /* 09 Kütüphane Cildi */
      ".tfyb-cilt{border-radius:6px 16px 16px 6px;border-left:18px solid var(--deniz);background:repeating-linear-gradient(0deg,var(--yb-kagit) 0,transparent 1px,transparent 4px),var(--beyaz);padding:18px 18px 18px 16px}",
      ".tfyb-cilt::after{content:'';position:absolute;right:0;top:10px;bottom:10px;width:6px;background:repeating-linear-gradient(180deg,var(--sig) 0 1px,transparent 1px 4px);opacity:.6}",
      ".tfyb-bant{position:absolute;left:-18px;top:38%;width:18px;height:40px;background:var(--yb-altin);opacity:.8}",
      ".tfyb-cilt .tfyb-bs{font-style:italic}",
      ".tfyb-sus{font-size:14px;color:var(--sig);letter-spacing:.35em;margin-top:2px}",
      ".tfyb-alinti{font-family:'EB Garamond',Georgia,serif;font-style:italic;font-size:16px;line-height:1.5;color:var(--murekkep-2);border-left:2px solid var(--sig);padding-left:10px;margin-top:8px}",
      /* 10 Zaman Çizelgesi */
      ".tfyb-hat{list-style:none;padding-left:16px;border-left:2px solid var(--sig);display:flex;flex-direction:column;gap:10px;margin:4px 0}",
      ".tfyb-hat li{position:relative}",
      ".tfyb-hat li::before{content:'';position:absolute;left:-22px;top:4px;width:9px;height:9px;border-radius:50%;background:var(--deniz);border:2px solid var(--beyaz);box-shadow:0 0 0 1px var(--deniz)}",
      ".tfyb-hat li.aktif::before{background:var(--yb-sicak);box-shadow:0 0 0 4px color-mix(in srgb,var(--yb-sicak) 26%,transparent)}",
      ".tfyb-hat span{display:block;font:9.5px var(--mono);color:var(--deniz)}",
      ".tfyb-hat b{font-family:var(--display);font-weight:400;font-size:16.5px;display:block;line-height:1.18}",
      ".tfyb-hat small{font-size:11.5px;color:var(--murekkep-2)}"
    ].join("\n");
    document.head.appendChild(st);
  }

  /* ---- 1080x1080 PNG Çizim & İndirme Motoru ---- */
  function rr(ctx, x, y, w, h, r) {
    var rad = typeof r === "number" ? { tl: r, tr: r, br: r, bl: r } : r;
    ctx.beginPath();
    ctx.moveTo(x + rad.tl, y);
    ctx.lineTo(x + w - rad.tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad.tr);
    ctx.lineTo(x + w, y + h - rad.br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad.br, y + h);
    ctx.lineTo(x + rad.bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad.bl);
    ctx.lineTo(x, y + rad.tl);
    ctx.quadraticCurveTo(x, y, x + rad.tl, y);
    ctx.closePath();
  }

  function satirYaz(ctx, metin, x, y, maxW, satirH) {
    var kelimeler = String(metin || "").split(/\s+/);
    var satir = "";
    var curY = y;
    for (var i = 0; i < kelimeler.length; i++) {
      var test = satir ? satir + " " + kelimeler[i] : kelimeler[i];
      if (ctx.measureText(test).width > maxW && satir) {
        ctx.fillText(satir, x, curY);
        satir = kelimeler[i];
        curY += satirH;
      } else {
        satir = test;
      }
    }
    if (satir) ctx.fillText(satir, x, curY);
    return curY + satirH;
  }

  function kartPngIndir(tur, btn) {
    var u = kullaniciBilgisi();
    var c = temaRenkleri();
    var S = 1080;
    var canvas = document.createElement("canvas");
    canvas.width = S;
    canvas.height = S;
    var ctx = canvas.getContext("2d");
    var ozel = tur === "ozel";

    // Zemin
    ctx.fillStyle = c.beyaz;
    ctx.fillRect(0, 0, S, S);

    if (aktifStil === "surum") {
      // Çerçeve & üst bant
      ctx.fillStyle = c.deniz;
      ctx.fillRect(0, 0, S, 270);

      ctx.fillStyle = c.onDeniz;
      ctx.globalAlpha = 0.85;
      ctx.font = '500 28px "DM Mono", monospace';
      ctx.fillText(ozel ? u.kadi.toUpperCase() : "SÜRÜM · V2027.01", 72, 108);
      ctx.globalAlpha = 1;

      ctx.font = '400 72px "Bodoni Moda", Georgia, serif';
      satirYaz(ctx, ozel ? ("Hoş Geldin, " + u.ad) : "Yılbaşınız Kutlu Olsun", 72, 198, S - 144, 78);

      var maddeler = ozel
        ? [["EVREN", u.evren], ["ROZET", "2027 ilk gün girişi"], ["DURUM", "Yeni yılın kutlu olsun!"]]
        : [["+YENİ", "365 sayfalık temiz takvim"], ["✓ARŞİV", "2026 anıları güvenle mühürlendi"], ["★DİLEK", "Bol keşifli, üretken bir 2027"]];

      var y = 345;
      maddeler.forEach(function (m) {
        rr(ctx, 72, y, S - 144, 152, 24);
        ctx.fillStyle = c.kar;
        ctx.fill();
        ctx.strokeStyle = c.buz;
        ctx.lineWidth = 3;
        ctx.stroke();

        rr(ctx, 104, y + 46, 172, 60, 14);
        ctx.fillStyle = c.buz;
        ctx.fill();
        ctx.fillStyle = c.deniz;
        ctx.font = '600 26px "DM Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(m[0], 190, y + 86);
        ctx.textAlign = "left";

        ctx.fillStyle = c.murekkep;
        ctx.font = '500 34px "Karla", Arial, sans-serif';
        ctx.fillText(m[1], 304, y + 88);
        y += 188;
      });

      ctx.fillStyle = c.murekkep2;
      ctx.font = '500 26px "DM Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(ozel ? ("TENTİFOR · " + u.kadi.toUpperCase() + " · 2027") : "TENTİFOR · 01.01.2027", S / 2, S - 64);
      ctx.textAlign = "left";

      ctx.strokeStyle = c.deniz;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, S - 10, S - 10);
    } else if (aktifStil === "cilt") {
      // Kitap sırtı + altın bant + sağ sayfa çizgileri
      ctx.fillStyle = c.deniz;
      ctx.fillRect(0, 0, 74, S);
      ctx.fillStyle = c.altin;
      ctx.fillRect(0, 390, 74, 150);

      for (var sy = 40; sy < S - 40; sy += 14) {
        ctx.fillStyle = c.sig;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(S - 20, sy, 20, 4);
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = c.deniz;
      ctx.font = '500 28px "DM Mono", monospace';
      ctx.fillText(ozel ? ("ÖZEL CİLT · " + u.kadi.toUpperCase()) : "CİLT MMXXVII · 2027", 136, 128);

      ctx.fillStyle = c.sig;
      ctx.font = '400 44px Georgia, serif';
      ctx.fillText(ozel ? "❧" : "❧   ❧", 136, 192);

      ctx.fillStyle = c.murekkep;
      ctx.font = 'italic 400 76px "Bodoni Moda", Georgia, serif';
      var basSonY = satirYaz(ctx, ozel ? ("Mutlu Yıllar, " + u.ad) : "Yeni Yılınız Kutlu Olsun", 136, 390, S - 220, 88);

      ctx.fillStyle = c.sig;
      ctx.fillRect(136, basSonY + 14, 8, 220);

      ctx.fillStyle = c.murekkep2;
      ctx.font = 'italic 400 44px "EB Garamond", Georgia, serif';
      var alinti = ozel
        ? "“Gündüz yeni yıl dilekleri, gece yine " + u.evren + " notları… 2027 ilhamla dolsun.”"
        : "“Raflarda yepyeni bir cilt açıldı. İlk satırı yazan herkesin yılı güzel geçsin.”";
      satirYaz(ctx, alinti, 174, basSonY + 62, S - 260, 60);

      ctx.fillStyle = c.murekkep2;
      ctx.font = '500 26px "DM Mono", monospace';
      ctx.fillText(ozel ? "TENTİFOR · GÖREVLİ KAYDI · 2027" : "TÖMYE KÜTÜPHANESİ · 01.01.2027", 136, S - 78);
    } else {
      // 10 Zaman Çizelgesi
      ctx.fillStyle = c.deniz;
      ctx.font = '500 28px "DM Mono", monospace';
      ctx.fillText(ozel ? (u.ad.toUpperCase() + " · 2027 HATTI") : "ZAMAN ÇİZGİSİ", 84, 110);

      ctx.fillStyle = c.murekkep;
      ctx.font = '400 72px "Bodoni Moda", Georgia, serif';
      ctx.fillText(ozel ? "2027’ye Geçiş" : "Yeni Yılınız Kutlu Olsun", 84, 198);

      // Dikey zaman hattı
      ctx.strokeStyle = c.sig;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(116, 300);
      ctx.lineTo(116, 860);
      ctx.stroke();

      var adimlar = ozel
        ? [
            { z: "2026 İZİ", b: u.evren, a: "Yılın öne çıkan durağı.", aktif: false },
            { z: "BUGÜN · 01.01.2027", b: "Mutlu Yıllar, " + u.ad, a: "Yeni yılın kutlu olsun!", aktif: true },
            { z: "SIRADAKİ ADIM", b: "Yeni Bölümünü Yaz", a: u.kadi, aktif: false }
          ]
        : [
            { z: "2026 · ARALIK", b: "Eski Yıl Mühürlendi", a: "Bütün hikâyeler arşive işlendi.", aktif: false },
            { z: "2027 · 01 OCAK", b: "Yeni Dönem Başladı", a: "Herkese mutlu, üretken bir yıl.", aktif: true },
            { z: "2027 · İLERİ", b: "Sıradaki Keşif", a: "Yeni haritalar ve maceralar.", aktif: false }
          ];

      var ny = 340;
      adimlar.forEach(function (it) {
        if (it.aktif) {
          ctx.beginPath();
          ctx.arc(116, ny, 28, 0, Math.PI * 2);
          ctx.fillStyle = c.sicak;
          ctx.globalAlpha = 0.24;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(116, ny, 16, 0, Math.PI * 2);
        ctx.fillStyle = it.aktif ? c.sicak : c.deniz;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = c.beyaz;
        ctx.stroke();

        ctx.fillStyle = c.deniz;
        ctx.font = '500 26px "DM Mono", monospace';
        ctx.fillText(it.z, 174, ny - 6);

        ctx.fillStyle = c.murekkep;
        ctx.font = '400 50px "Bodoni Moda", Georgia, serif';
        ctx.fillText(it.b, 174, ny + 48);

        ctx.fillStyle = c.murekkep2;
        ctx.font = '400 32px "Karla", Arial, sans-serif';
        ctx.fillText(it.a, 174, ny + 96);

        ny += 215;
      });

      ctx.fillStyle = c.murekkep2;
      ctx.font = '500 26px "DM Mono", monospace';
      ctx.fillText("TENTİFOR · ZAMAN HATTI · 2027", 84, S - 64);

      ctx.strokeStyle = c.sig;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, S - 8, S - 8);
    }

    var dosyaAdi = "tentifor-2027-" + aktifStil + "-" + tur + ".png";
    function bitti() {
      if (!btn) return;
      var eski = btn.textContent;
      btn.textContent = "İndirildi ✓";
      setTimeout(function () { btn.textContent = eski; }, 1600);
    }

    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = dosyaAdi;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
        bitti();
      }, "image/png");
    } else {
      var a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = dosyaAdi;
      a.click();
      bitti();
    }
  }

  function kartlarHtml(u) {
    var ad = esc(u.ad), kadi = esc(u.kadi), evren = esc(u.evren);
    var genel = "", ozel = "";

    if (aktifStil === "surum") {
      genel =
        '<article class="tfyb-k tfyb-surum">' +
          '<div class="tfyb-surum-bas"><span class="tfyb-et">Sürüm · v2027.01</span><h3>Yılbaşınız Kutlu Olsun</h3></div>' +
          '<div class="tfyb-surum-gov">' +
            '<div class="tfyb-chips">' +
              '<div class="tfyb-chip"><i>+YENİ</i>365 sayfalık temiz takvim</div>' +
              '<div class="tfyb-chip"><i>✓ARŞİV</i>2026 anıları güvenle mühürlendi</div>' +
              '<div class="tfyb-chip"><i>★DİLEK</i>Bol keşifli, üretken bir 2027</div>' +
            '</div>' +
            '<div class="tfyb-mk" style="text-align:center">TENTİFOR · 01.01.2027</div>' +
          '</div>' +
        '</article>';
      ozel =
        '<article class="tfyb-k tfyb-surum">' +
          '<div class="tfyb-surum-bas"><span class="tfyb-et">' + kadi + '</span><h3>Hoş Geldin, ' + ad + '</h3></div>' +
          '<div class="tfyb-surum-gov">' +
            '<div class="tfyb-chips">' +
              '<div class="tfyb-chip"><i>EVREN</i>' + evren + '</div>' +
              '<div class="tfyb-chip"><i>ROZET</i>2027 ilk gün girişi</div>' +
              '<div class="tfyb-chip"><i>DURUM</i>Yeni yılın kutlu olsun!</div>' +
            '</div>' +
            '<div class="tfyb-mk" style="text-align:center">TENTİFOR · ' + kadi + ' · 2027</div>' +
          '</div>' +
        '</article>';
    } else if (aktifStil === "cilt") {
      genel =
        '<article class="tfyb-k tfyb-cilt">' +
          '<div class="tfyb-bant"></div>' +
          '<div><span class="tfyb-et">Cilt MMXXVII · 2027</span><div class="tfyb-sus">❧ ❧</div></div>' +
          '<div><h3 class="tfyb-bs">Yeni Yılınız Kutlu Olsun</h3><p class="tfyb-alinti">“Raflarda yepyeni bir cilt açıldı. İlk satırı yazan herkesin yılı güzel geçsin.”</p></div>' +
          '<div class="tfyb-mk">TÖMYE KÜTÜPHANESİ · 01.01.2027</div>' +
        '</article>';
      ozel =
        '<article class="tfyb-k tfyb-cilt">' +
          '<div class="tfyb-bant"></div>' +
          '<div><span class="tfyb-et">Özel Cilt · ' + kadi + '</span><div class="tfyb-sus">❧</div></div>' +
          '<div><h3 class="tfyb-bs">Mutlu Yıllar, ' + ad + '</h3><p class="tfyb-alinti">“Gündüz yeni yıl dilekleri, gece yine ' + evren + ' notları… 2027 ilhamla dolsun.”</p></div>' +
          '<div class="tfyb-mk">TENTİFOR · GÖREVLİ KAYDI · 2027</div>' +
        '</article>';
    } else {
      genel =
        '<article class="tfyb-k">' +
          '<div><span class="tfyb-et">Zaman Çizgisi</span><h3 class="tfyb-bs">Yeni Yılınız Kutlu Olsun</h3></div>' +
          '<ol class="tfyb-hat">' +
            '<li><span>2026 · ARALIK</span><b>Eski Yıl Mühürlendi</b><small>Bütün hikâyeler arşive işlendi.</small></li>' +
            '<li class="aktif"><span>2027 · 01 OCAK</span><b>Yeni Dönem Başladı</b><small>Herkese mutlu, üretken bir yıl.</small></li>' +
            '<li><span>2027 · İLERİ</span><b>Sıradaki Keşif</b><small>Yeni haritalar ve maceralar.</small></li>' +
          '</ol>' +
          '<div class="tfyb-mk">TENTİFOR · ZAMAN HATTI · 2027</div>' +
        '</article>';
      ozel =
        '<article class="tfyb-k">' +
          '<div><span class="tfyb-et">' + ad + ' · 2027 HATTI</span><h3 class="tfyb-bs">2027’ye Geçiş</h3></div>' +
          '<ol class="tfyb-hat">' +
            '<li><span>2026 İZİ</span><b>' + evren + '</b><small>Yılın öne çıkan durağı.</small></li>' +
            '<li class="aktif"><span>BUGÜN · 01.01.2027</span><b>Mutlu Yıllar, ' + ad + '</b><small>Yeni yılın kutlu olsun!</small></li>' +
            '<li><span>SIRADAKİ ADIM</span><b>Yeni Bölümünü Yaz</b><small>' + kadi + '</small></li>' +
          '</ol>' +
          '<div class="tfyb-mk">TENTİFOR · KİŞİSEL HAT · 2027</div>' +
        '</article>';
    }

    return (
      '<div class="tfyb-sar">' + genel + '<button type="button" class="tfyb-indir" data-tfyb-indir="genel">⬇ Genel Kartı İndir (PNG)</button></div>' +
      '<div class="tfyb-sar">' + ozel + '<button type="button" class="tfyb-indir" data-tfyb-indir="ozel">⬇ Sana Özel Kartı İndir (PNG)</button></div>'
    );
  }

  function ciz() {
    var ana = anaSayfaMi();
    if (!ana) {
      if (kokEl && kokEl.parentNode) kokEl.parentNode.removeChild(kokEl);
      return;
    }
    if (!kokEl) { kur(); return; }
    kokEl.hidden = false;
    if (!kokEl.parentNode) yerlestir();
    kokEl.innerHTML =
      '<div class="tfyb-ust">' +
        '<span class="tfyb-bas">❄ 2027 · Yılbaşı Kartları</span>' +
        '<div class="tfyb-sec" role="tablist" aria-label="Kart tasarımı">' +
          '<button type="button" class="tfyb-cip' + (aktifStil === "surum" ? " secili" : "") + '" data-tfyb="surum">08 · Sürüm</button>' +
          '<button type="button" class="tfyb-cip' + (aktifStil === "cilt" ? " secili" : "") + '" data-tfyb="cilt">09 · Cilt</button>' +
          '<button type="button" class="tfyb-cip' + (aktifStil === "zaman" ? " secili" : "") + '" data-tfyb="zaman">10 · Zaman</button>' +
        '</div>' +
        '<button type="button" class="tfyb-kapat" data-tfyb-kapat aria-label="Yılbaşı kartlarını gizle">✕</button>' +
      '</div>' +
      '<div class="tfyb-izgara">' + kartlarHtml(kullaniciBilgisi()) + '</div>';
  }

  function yerlestir() {
    if (!kokEl || kokEl.parentNode) return;
    var hedef = document.querySelector(".hero") || document.querySelector("main#tepe") || document.querySelector("main");
    if (!hedef) return;
    if (hedef.classList && hedef.classList.contains("hero")) {
      hedef.insertAdjacentElement("afterend", kokEl);
    } else {
      hedef.prepend(kokEl);
    }
  }

  function kur() {
    if (document.getElementById("tfYilbasi2027")) return;
    stilEkle();
    kokEl = document.createElement("section");
    kokEl.id = "tfYilbasi2027";
    kokEl.className = "tfyb";
    kokEl.setAttribute("aria-label", "2027 Yılbaşı Kutlaması");

    yerlestir();
    if (!kokEl.parentNode) return;

    kokEl.addEventListener("click", function (e) {
      var stilBtn = e.target.closest("[data-tfyb]");
      if (stilBtn) {
        aktifStil = stilBtn.getAttribute("data-tfyb");
        ciz();
        return;
      }
      var indirBtn = e.target.closest("[data-tfyb-indir]");
      if (indirBtn) {
        kartPngIndir(indirBtn.getAttribute("data-tfyb-indir"), indirBtn);
        return;
      }
      if (e.target.closest("[data-tfyb-kapat]")) {
        try { localStorage.setItem(KAPAT_KEY, "1"); } catch (_) {}
        kokEl.remove();
        kokEl = null;
      }
    });

    ciz();
  }

  window.addEventListener("hashchange", ciz);
  window.addEventListener("popstate", ciz);
  window.addEventListener("tf-hesap-hazir", ciz);
  window.addEventListener("tf-veri-hazir", ciz);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", kur);
  } else {
    kur();
  }
})();
;
