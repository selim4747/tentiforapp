const YARATICI_ANAHTAR="tentiforapp_yaratici_anahtar",KISI_HAL_SINIR=12,KONUK_SINIR=30;function kisiB64(i,a){return i=String(i||""),/^[A-Za-z0-9+/=]+$/.test(i)&&i.length<=a?i:""}function kisiTemizle(i){if(!i||typeof i!="object")return null;const a={bicim:FAN_BICIM,surum:1,tur:"kisi",id:fanMetin(i.id,40).replace(/[^\w-]/g,"")||fanId(),evren:/^[a-z0-9]{1,12}$/.test(i.evren||"")?i.evren:"e25",ad:fanMetin(i.ad,80),unvan:fanMetin(i.unvan,80),ozet:fanMetin(i.ozet,2e3),yazar:fanMetin(i.yazar,80),olusturma:fanMetin(i.olusturma,30),guncelleme:fanMetin(i.guncelleme,30),kisilik:(Array.isArray(i.kisilik)?i.kisilik:[]).slice(0,12).map(function(e){return{ad:fanMetin(e&&e.ad,80),aciklama:fanMetin(e&&e.aciklama,1500)}}).filter(function(e){return e.ad.trim()||e.aciklama.trim()})};if(i.imza&&typeof i.imza=="object"){const e=kisiB64(i.imza.a,120),t=kisiB64(i.imza.s,200);e&&t&&(a.imza={a:e,s:t})}if(!a.ad.trim())return null;if(i.dogum&&typeof i.dogum=="object"){const e={kapi:fanMetin(i.dogum.kapi,80),soz:fanMetin(i.dogum.soz,200),t:fanMetin(i.dogum.t,30)};(e.kapi.trim()||e.soz.trim())&&(a.dogum=e)}return a}function konukTemizle(i){return(Array.isArray(i)?i:[]).slice(0,30).map(kisiTemizle).filter(Boolean)}function kisiImzaMetni(i){return JSON.stringify({id:i.id,ad:i.ad,kisilik:(i.kisilik||[]).map(function(a){return[a.ad,a.aciklama]})})}async function yaraticiAnahtari(){let i=jsonOku(YARATICI_ANAHTAR,null);if(!i||!i.a||!i.gizli){const a=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},!0,["sign","verify"]);i={a:bayttanBase64(new Uint8Array(await crypto.subtle.exportKey("raw",a.publicKey))),gizli:await crypto.subtle.exportKey("jwk",a.privateKey)},jsonYaz(YARATICI_ANAHTAR,i)}return i}function benimYaratigimMi(i){const a=jsonOku(YARATICI_ANAHTAR,null);return!!(a&&a.a&&i&&i.imza&&i.imza.a===a.a)}async function kisiImzala(i){const a=await yaraticiAnahtari(),e=await crypto.subtle.importKey("jwk",a.gizli,{name:"ECDSA",namedCurve:"P-256"},!1,["sign"]),t=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},e,new TextEncoder().encode(kisiImzaMetni(i)));return i.imza={a:a.a,s:bayttanBase64(new Uint8Array(t))},i}const kisiDogrulamaOnbellek={};async function kisiDogrula(i){if(!i||!i.imza)return"imzasiz";const a=i.imza.a+"|"+i.imza.s+"|"+kisiImzaMetni(i);if(kisiDogrulamaOnbellek[a])return kisiDogrulamaOnbellek[a];let e="degismis";try{const t=await crypto.subtle.importKey("raw",base64tenBayt(i.imza.a),{name:"ECDSA",namedCurve:"P-256"},!1,["verify"]);e=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},t,base64tenBayt(i.imza.s),new TextEncoder().encode(kisiImzaMetni(i)))?"gecerli":"degismis"}catch{e="degismis"}return kisiDogrulamaOnbellek[a]=e,e}const KISI_KAYIT={};let kisiKayitNo=0,kisiTazeleZaman=null;function kisiRozet(i){const a="k"+ ++kisiKayitNo;return KISI_KAYIT[a]=i,clearTimeout(kisiTazeleZaman),kisiTazeleZaman=setTimeout(kisiRozetleriTazele,0),'<span class="kisi-imza" data-kisi-imza="'+a+'">'+(i.imza?"imza denetleniyor…":"imzasız")+"</span>"}async function kisiRozetleriTazele(){const i=KISI_KAYIT;for(const a of Array.from(document.querySelectorAll("[data-kisi-imza]"))){const e=i[a.getAttribute("data-kisi-imza")];if(!e)continue;const t=await kisiDogrula(e);a.textContent={gecerli:"✓ yaratıcısının imzası",degismis:"⚠ değiştirilmiş: kişilik halleri yaratıcısına ait değil",imzasiz:"imzasız"}[t],a.className="kisi-imza "+t}}function kisiGuncel(i){if(!i||!i.imza)return i;const a=fanEserlerim().concat(fanSiteListesi("kisi")).filter(function(e){return e&&e.tur==="kisi"&&e.id===i.id&&e.imza&&e.imza.a===i.imza.a});return a.sort(function(e,t){return String(t.guncelleme||"").localeCompare(String(e.guncelleme||""))}),a[0]&&String(a[0].guncelleme||"")>String(i.guncelleme||"")?a[0]:i}function kisiHalleriHtml(i){const a=i.kisilik||[];return a.length?'<dl class="kisi-haller">'+a.map(function(e){return"<dt>"+kacir(e.ad||"—")+"</dt><dd>"+paragraf(e.aciklama)+"</dd>"}).join("")+"</dl>":""}function kisiGovde(i,a){return'<p class="ust">Evrengezer · '+kacir(String(i.evren||"e25").toUpperCase())+" · okur kişisi</p><h1>"+kacir(i.ad)+'</h1><div class="bilgi">'+(i.unvan?"<div><b>Unvan:</b> "+kacir(i.unvan)+"</div>":"")+(i.yazar?"<div><b>Yaratan:</b> "+kacir(i.yazar)+"</div>":"")+(a?"":"<div>"+kisiRozet(i)+"</div>")+"</div>"+(i.ozet?paragraf(i.ozet):"")+((i.kisilik||[]).length?"<h2>Kişilik halleri</h2>"+kisiHalleriHtml(i)+'<p class="bilgi">Kişilik halleri yaratıcısına aittir; bu kişiyi götüren başka biri onları değiştiremez.</p>':"")}function konukGovde(i,a){const e=i.konuklar||[];return e.length?"<h2>Konuk kişiler</h2>"+e.map(function(t){const n=kisiGuncel(t);return'<div class="konuk"><h3>'+kacir(n.ad)+(n.unvan?' <span class="bilgi">· '+kacir(n.unvan)+"</span>":"")+'</h3><div class="bilgi">'+kacir(String(n.evren||"e25").toUpperCase())+" kişisi"+(n.yazar?" · yaratan: "+kacir(n.yazar):"")+(a?"":" · "+kisiRozet(n))+"</div>"+(n.ozet?paragraf(n.ozet):"")+kisiHalleriHtml(n)+"</div>"}).join(""):""}function e25Kisileri(){const i={},a=[],e=function(t,n,s){!t||t.tur!=="kisi"||!t.id||i[t.id]||(i[t.id]=!0,a.push({e:t,kaynak:n,konuk:!!s}))};return fanEserlerim().forEach(function(t){e(t,"benim")}),fanSiteListesi("kisi").forEach(function(t){e(t,"site")}),fanAcilanlar().forEach(function(t){e(t,"acilan")}),evrKonukHavuzu().forEach(function(t){e(kisiTemizle(t.k),"site",!0)}),a}let kisiDuzenlenen=null,kisiGoturulen=null;function kisiBul(i,a){const t=(i==="benim"?fanEserlerim():i==="site"?fanSiteListesi("kisi"):fanAcilanlar()).find(function(s){return s.tur==="kisi"&&s.id===a});if(t)return t;const n=evrKonukHavuzu().find(function(s){return s.k&&s.k.id===a});return n?kisiTemizle(n.k):null}function kisiFormHtml(i){const a=(i&&i.kisilik||[]).map(function(n){return(n.ad||"")+": "+String(n.aciklama||"").replace(/\n+/g," ")}).join(`
`),e=i&&i.yazar||typeof hesapProfil!="undefined"&&hesapProfil&&(hesapProfil.gorunen_ad||hesapProfil.kullanici_adi)||"",t=i?"":'<div class="e25-dogum-form"><b>Doğum</b><span class="oyun-not">Her Evrengezer E25’te doğar: bir kapıdan çıkar ve ilk sözünü söyler.</span><label for="kisiKapi">Hangi kapıdan çıktı?</label><select class="kod-giris arac-giris" id="kisiKapi"><option value="">E25’in sisinden</option>'+e25Kapilar().filter(function(n){return!n.kilitli}).map(function(n){return'<option value="'+kacir(n.ad)+'">'+kacir(n.ad)+"</option>"}).join("")+'</select><label for="kisiIlkSoz">İlk sözü</label><input class="kod-giris arac-giris" id="kisiIlkSoz" maxlength="200" placeholder="Burası neresi? Taşım neden sıcak?"></div>';return'<div class="kisi-form" data-kisi-form="'+kacir(i?i.id:"")+'">'+t+'<label for="kisiAd">Adı</label><input class="kod-giris arac-giris" id="kisiAd" maxlength="80" value="'+kacir(i?i.ad:"")+'"><label for="kisiUnvan">Unvanı</label><input class="kod-giris arac-giris" id="kisiUnvan" maxlength="80" value="'+kacir(i?i.unvan:"")+'" placeholder="Taş taşıyıcısı, gezgin, kaçak…"><label for="kisiOzet">Kim o?</label><textarea class="kod-giris arac-giris fan-uzun" id="kisiOzet" rows="4" maxlength="2000">'+kacir(i?i.ozet:"")+'</textarea><label for="kisiHaller">Kişilik halleri (her satıra bir tane — “Hal: açıklama”)</label><textarea class="kod-giris arac-giris fan-uzun" id="kisiHaller" rows="5" placeholder="Sakin: Tehlikede bile sesi titremez.&#10;Öfkeli: Taşını sıkınca evrenler çatırdar.">'+kacir(a)+'</textarea><label for="kisiYazar">Yaratan (takma ad olabilir)</label><input class="kod-giris arac-giris" id="kisiYazar" maxlength="80" value="'+kacir(e)+'"><div class="oyun-sira"><button class="dugme" data-kisi-kaydet="'+kacir(i?i.id:"")+'">'+(i?"Kaydet ve imzala":"Ekle ve imzala")+"</button>"+(i?'<button class="dugme dugme-sade" data-kisi-vazgec>Vazgeç</button><button class="dugme dugme-sade y-sil" data-kisi-sil="'+kacir(i.id)+'">Sil</button>':"")+'</div><p class="pencere-durum" id="kisiDurum" role="status"></p></div>'}function kisiGoturHtml(i,a){const e=fanEserlerim(),t=e.filter(function(s){return s.tur==="hikaye"}),n=e.filter(function(s){return s.tur==="evren"&&!s.e99});return'<div class="kisi-gotur"><label for="kisiHedef">Nereye götürülsün?</label><select class="kod-giris arac-giris" id="kisiHedef"><option value="yeni-hikaye">Yeni bir hikâye yaz</option>'+t.map(function(s){return'<option value="hikaye:'+kacir(s.id)+'">Hikâye: '+kacir(fanAd(s))+"</option>"}).join("")+n.map(function(s){return'<option value="evren:'+kacir(s.id)+'">Evren: '+kacir(fanAd(s))+"</option>"}).join("")+kanonHikayeSecenekleri()+'</select><p class="oyun-not">Kanon evrenlerde herkes Evrengezer hikâyesi yazabilir; topluluk yapımı evrenlere Evrengezeri yalnızca sahibi ve yetkilileri getirir. Kişi oraya konuk olarak girer. Onu istediğin hikâyede yazabilirsin; kişilik halleri yaratıcısına ait kalır.</p><div class="oyun-sira"><button class="dugme" data-kisi-gotur-onay="'+kacir(a)+'">Götür</button><button class="dugme dugme-sade" data-kisi-gotur-kapat>Vazgeç</button></div></div>'}function kanonHikayeSecenekleri(){const i=[];(veri.haritalar||[]).forEach(function(e){e&&e.ad&&e.id!=="legacy-universe"&&kanonEvrenErisimi(e.id)&&i.push(e.ad)}),fanSiteListesi("evren").forEach(function(e){e.kanon===!0&&e.ad&&i.push(e.ad)});const a=(veri.haritalar||[]).find(function(e){return e&&e.id==="legacy-universe"});return i.filter(function(e,t,n){return n.indexOf(e)===t}).map(function(e){return'<option value="yeni-hikaye@'+kacir(e)+'">Kanon evrende yeni hikâye: '+kacir(e)+"</option>"}).join("")+(a?'<option value="yeni-hikaye@'+kacir(a.ad)+'">Test evreninde deneme hikâyesi: '+kacir(a.ad)+"</option>":"")}function kisiKartHtml(i){const a=i.e,e=i.kaynak+":"+a.id,t=i.kaynak==="benim"&&(benimYaratigimMi(a)||!a.imza),n=a.dogum||{},s=evrKonukYerleri(a.id),r=e25Damgalar(a.id),l='<p class="oyun-not evr-dogdu">E25’te doğdu'+(n.kapi?" · "+kacir(n.kapi)+" kapısından":"")+(n.soz?" · ilk sözü: “"+kacir(n.soz)+"”":"")+(a.evren&&a.evren!=="e25"?" · ilk göründüğü evren: "+kacir(String(a.evren).toUpperCase()):"")+"</p>"+(s.length?'<p class="oyun-not evr-gezdi"><b>Göründüğü yerler:</b> '+s.slice(0,8).map(kacir).join(" · ")+(s.length>8?" …":"")+"</p>":"")+'<div class="e25-pasaport"><span class="oyun-etiket">Pasaport · '+r.length+" damga</span>"+(r.length?'<div class="e25-damgalar">'+r.map(e25DamgaHtml).join("")+"</div>":'<span class="oyun-not"> henüz boş: başka bir evrende hikâyeye konuk olunca damga gelir</span>')+"</div>";return t&&kisiDuzenlenen===a.id?'<div class="kutu-y kisi-kart">'+kisiFormHtml(a)+l+"</div>":'<div class="kutu-y kisi-kart"><div class="kisi-bas"><b>'+kacir(a.ad)+"</b>"+(a.unvan?' <span class="oyun-not">'+kacir(a.unvan)+"</span>":"")+'</div><div class="oyun-not">'+(a.yazar?"Yaratan: "+kacir(a.yazar)+" · ":"")+(i.konuk&&i.kaynak==="site"?"bir esere konuk olarak geldi":{benim:t?"senin kişin":"senin kopyan",site:"sitede",acilan:"dosyadan"}[i.kaynak])+" · "+kisiRozet(a)+"</div>"+(a.ozet?paragraf(a.ozet):"")+kisiHalleriHtml(a)+'<div class="oyun-sira"><button class="dugme dugme-sade" data-kisi-gotur="'+kacir(e)+'">Başka evrene götür</button><button class="dugme dugme-sade" data-kisi-kart="'+kacir(e)+'">Kişi kartı (hikâye)</button>'+(t?'<button class="dugme dugme-sade" data-kisi-duzenle="'+kacir(a.id)+'">Düzenle</button><button class="dugme dugme-sade" data-kisi-paylas="'+kacir(e)+'">Dosya / yazara gönder</button>':"")+"</div>"+(kisiGoturulen===e?kisiGoturHtml(a,e):"")+(typeof konukHaritasiHtml=="function"?konukHaritasiHtml(a,e):"")+l+"</div>"}function e25KisilerHtml(){const i=e25Kisileri(),a=uretimAcik("kisi")?'<details class="kutu-y"'+(i.some(function(e){return e.kaynak==="benim"})?"":" open")+"><summary><b>+ Evrengezerini ekle</b></summary>"+(kisiDuzenlenen===""||kisiDuzenlenen===null?kisiFormHtml(null):'<p class="oyun-not">Önce açık düzenlemeyi bitir.</p>')+"</details>":'<div class="kutu-y svk-kapi"><b>🔒 Evrengezerini ekle</b><p class="oyun-not">'+kacir(seviyeKapiMetni(SEVIYE_URETIM.kisi.seviye))+"</p>"+seviyeCubukHtml(SEVIYE_URETIM.kisi.seviye)+"</div>";return e25DogumSahnesiHtml()+e25SalonHtml()+'<div class="e25-kisiler"><h3 class="evs-ara-baslik">Okurların Evrengezerleri'+(i.length>=6?" · "+i.length+'</h3><input class="kod-giris e25-ara" id="e25Ara" type="search" placeholder="Evrengezer ara (ad, unvan, yaratan)" aria-label="Evrengezer ara">':"</h3>")+'<p class="oyun-not">E25 Evrengezerlere özgü: isteyen buraya kendi Evrengezerini ekler. Kişilik halleri yaratanın imzasıyla kilitlidir; başkaları kişiyi kendi evrenine ya da hikâyesine götürüp yazabilir ama kişiliğini değiştiremez.</p>'+(i.length?i.map(kisiKartHtml).join(""):'<p class="oyun-not">Henüz kimse eklemedi.</p>')+a+"</div>"}function konukDuzenleyiciHtml(i){const a=i&&i.konuklar||[];return a.length?'<div class="kutu-y konuk-duzen"><div class="oyun-etiket">Konuk kişiler</div><p class="oyun-not">Kişilik halleri yaratıcısına ait; burada değiştirilemez. Hikâyende onları istediğin gibi yaşatabilirsin.</p>'+a.map(function(e){const t=kisiGuncel(e);return'<div class="konuk"><b>'+kacir(t.ad)+"</b>"+(t.unvan?' <span class="oyun-not">'+kacir(t.unvan)+"</span>":"")+'<div class="oyun-not">'+(t.yazar?"yaratan: "+kacir(t.yazar)+" · ":"")+kisiRozet(t)+"</div>"+kisiHalleriHtml(t)+'<button class="dugme dugme-sade y-sil" data-konuk-cikar="'+kacir(i.id)+":"+kacir(t.id)+'">Konuğu çıkar</button></div>'}).join("")+"</div>":""}function kisiHalleriAyir(i){return String(i||"").split(/\n+/).map(function(a){return a.trim()}).filter(Boolean).slice(0,12).map(function(a){const e=a.indexOf(":");return e>0?{ad:a.slice(0,e).trim().slice(0,80),aciklama:a.slice(e+1).trim().slice(0,1500)}:{ad:a.slice(0,80),aciklama:""}})}async function kisiKaydet(i,a){if(!i&&!uretimAcik("kisi"))return seviyeUyari("kisi"),"Evrengezer yaratmak "+seviyeKapiMetni(SEVIYE_URETIM.kisi.seviye)+".";const e=(document.querySelector("#kisiKapi")||{}).value||"",t=((document.querySelector("#kisiIlkSoz")||{}).value||"").trim(),n=String(a.ad||"").trim();if(!n)return"Kişinin bir adı olsun.";const s=fanEserlerim();let r=i?s.find(function(o){return o.tur==="kisi"&&o.id===i}):null;if(r&&r.imza&&!benimYaratigimMi(r))return"Bu kişiyi sen yaratmadın; kişiliğini yalnızca yaratıcısı değiştirebilir.";const l=new Date().toISOString();r||(r={bicim:FAN_BICIM,surum:1,tur:"kisi",id:fanId(),evren:"e25",olusturma:l},s.push(r)),r.ad=n.slice(0,80),r.unvan=String(a.unvan||"").trim().slice(0,80),r.ozet=String(a.ozet||"").slice(0,2e3),r.yazar=String(a.yazar||"").trim().slice(0,80),r.kisilik=kisiHalleriAyir(a.haller),r.guncelleme=l;try{await kisiImzala(r)}catch{return"İmzalanamadı: bu tarayıcı imzayı desteklemiyor."}return!i&&!r.dogum&&(r.dogum={kapi:e.slice(0,80),soz:t.slice(0,200),t:new Date().toISOString()},evrDogumSon=r.id),fanEserlerimYaz(s),""}function kisiGotur(i,a){const e=String(a||"");let t=null;if(/^yeni-hikaye@/.test(e)&&(t=e.slice(12),a="yeni-hikaye"),/^hikaye:/.test(e)){const l=fanEserlerim().find(function(u){return u.tur==="hikaye"&&u.id===e.slice(7)}),o=l?evaEvrengezerIzni(l.evren):{izin:!0};if(!o.izin)return eckaBildir(o.neden),null}const n=kisiTemizle(JSON.parse(JSON.stringify(i)));if(!n)return null;let s=fanEserlerim(),r;if(a==="yeni-hikaye"){const l=fanYeni("hikaye");if(!l||(s=fanEserlerim(),r=s.find(function(o){return o.id===l.id}),!r))return null;r.baslik=n.ad+" hakkında"}else{const l=a.split(":");r=s.find(function(o){return o.tur===l[0]&&o.id===l[1]})}if(!r)return null;if(r.konuklar=(Array.isArray(r.konuklar)?r.konuklar:[]).filter(function(l){return l.id!==n.id}),r.konuklar.push(n),r.tur==="hikaye"){const l=String(r.karakterler||"").split(",").map(function(o){return o.trim()}).filter(Boolean);l.indexOf(n.ad)===-1&&l.push(n.ad),r.karakterler=l.join(", ")}return t!==null&&r.tur==="hikaye"&&(t&&(r.evren=t),String(r.metin||"").trim()||(r.metin=yolculukIskeleti(i,t||r.evren))),r.guncelleme=new Date().toISOString(),fanEserlerimYaz(s),{tur:r.tur,id:r.id}}async function kisiKartUret(i){if(typeof kartFontlariHazir!="function")return null;await kartFontlariHazir();const a=1080,e=1920,t=document.createElement("canvas");t.width=a,t.height=e;const n=t.getContext&&t.getContext("2d");if(!n)return null;kartZemin(n,a,e);const s=typeof egKartCercevesi=="function"?egKartCercevesi():null;s&&(n.strokeStyle=s.renk,n.lineWidth=18,n.strokeRect(34,34,a-68,e-68));const r=110,l=a-220;n.fillStyle=KART_RENK.deniz,n.fillRect(r,170,6,64),kartEtiket(n,"E25 · Evrengezer",r+26,214,KART_RENK.murekkep2,26);let o=330;n.fillStyle=KART_RENK.murekkep;let u=120;n.font=KART_FONT.baslik(u);let k=kartSar(n,i.ad,l);for(;k.length>2&&u>64;)u-=8,n.font=KART_FONT.baslik(u),k=kartSar(n,i.ad,l);k.slice(0,2).forEach(function(c){o+=u,n.fillText(c,r,o)}),o+=30,n.font=KART_FONT.yazi(40,!0),n.fillStyle=KART_RENK.deniz;const d=[i.unvan,i.yazar?"yaratan: "+i.yazar:""].filter(Boolean).join(" · ");return d&&kartSar(n,d,l).slice(0,2).forEach(function(c){o+=52,n.fillText(c,r,o)}),o+=40,n.font=KART_FONT.yazi(38),n.fillStyle=KART_RENK.murekkep2,kartSar(n,String(i.ozet||"").replace(/\s+/g," ").slice(0,300),l).slice(0,5).forEach(function(c){o+=52,n.fillText(c,r,o)}),o+=50,(i.kisilik||[]).slice(0,5).forEach(function(c){o>e-360||(n.font=KART_FONT.mono(30,!0),n.fillStyle=KART_RENK.deniz,o+=56,n.fillText(String(c.ad||"").toLocaleUpperCase("tr").slice(0,40),r,o),n.font=KART_FONT.yazi(36),n.fillStyle=KART_RENK.murekkep,kartSar(n,String(c.aciklama||"").replace(/\s+/g," ").slice(0,160),l).slice(0,2).forEach(function(f){o+=48,n.fillText(f,r,o)}),o+=10)}),kartEtiket(n,"Kişilik halleri yaratanın imzasıyla kilitli",r,e-190,KART_RENK.murekkep2,22),kartEtiket(n,"TentiFor · "+KART_ADRES+"/evren/e25/",r,e-130,KART_RENK.yarik,24),t}document.addEventListener("click",async function(i){const a=i.target.closest("[data-kisi-kart]");if(!a)return;const e=a.dataset.kisiKart.split(":"),t=kisiBul(e[0],e.slice(1).join(":"));if(t){a.disabled=!0;try{const n=await kisiKartUret(t);if(!n)return;const s=await new Promise(function(o){n.toBlob(o,"image/png")}),r=fanSlug(t.ad)+"-e25-kart.png",l=new File([s],r,{type:"image/png"});if(navigator.canShare&&navigator.share&&navigator.canShare({files:[l]}))try{await navigator.share({files:[l],title:t.ad+" — E25 Evrengezeri"});return}catch(o){if(o&&o.name==="AbortError")return}kartIndir(s,r)}finally{a.disabled=!1}}}),document.addEventListener("click",async function(i){const a=i.target.closest("[data-kisi-kaydet], [data-kisi-vazgec], [data-kisi-sil], [data-kisi-duzenle], [data-kisi-paylas], [data-kisi-gotur], [data-kisi-gotur-kapat], [data-kisi-gotur-onay], [data-konuk-cikar]");if(!a)return;const e=a.dataset,t=function(){typeof EVS!="undefined"&&EVS&&typeof evrenSayfaCiz=="function"&&evrenSayfaCiz()};if(e.kisiKaydet!==void 0){const n=function(r){const l=document.querySelector(r);return l?l.value:""};a.disabled=!0;const s=await kisiKaydet(e.kisiKaydet,{ad:n("#kisiAd"),unvan:n("#kisiUnvan"),ozet:n("#kisiOzet"),haller:n("#kisiHaller"),yazar:n("#kisiYazar")});if(a.disabled=!1,s){const r=document.querySelector("#kisiDurum");r&&(r.textContent=s,r.className="pencere-durum kotu");return}kisiDuzenlenen=null,t();return}if(a.hasAttribute("data-kisi-vazgec")){kisiDuzenlenen=null,t();return}if(e.kisiSil){if(a.dataset.onay!=="1"){a.dataset.onay="1",a.textContent="Emin misin? Sil";return}fanEserlerimYaz(fanEserlerim().filter(function(n){return!(n.tur==="kisi"&&n.id===e.kisiSil)})),kisiDuzenlenen=null,t();return}if(e.kisiDuzenle){kisiDuzenlenen=e.kisiDuzenle,kisiGoturulen=null,t();return}if(e.kisiPaylas){const n=e.kisiPaylas.split(":"),s=kisiBul(n[0],n.slice(1).join(":"));s&&await fanPaylas(s,s.ad+" — E25 Evrengezeri"+(fanEposta()?". Alıcı: "+fanEposta():""));return}if(e.kisiGotur){kisiGoturulen=kisiGoturulen===e.kisiGotur?null:e.kisiGotur,t();return}if(a.hasAttribute("data-kisi-gotur-kapat")){kisiGoturulen=null,t();return}if(e.kisiGoturOnay){const n=e.kisiGoturOnay.split(":"),s=kisiBul(n[0],n.slice(1).join(":")),r=(document.querySelector("#kisiHedef")||{}).value||"yeni-hikaye",l=s?kisiGotur(s,r):null;if(kisiGoturulen=null,!l){t();return}l.tur==="hikaye"?(fanSecili.hikaye=l.id,fanSekme.hikaye="yaz",location.hash="#/fan",setTimeout(function(){fanHikayeCiz();const o=document.querySelector("#fanHikayeAlan");o&&o.scrollIntoView({block:"start"})},150)):(evrenSonrakiSekme="bilgi",location.hash="#/ev/benim/"+l.id),typeof eckaBildir=="function"&&eckaBildir(s.ad+" konuk olarak götürüldü");return}if(e.konukCikar){const n=e.konukCikar.split(":"),s=fanEserlerim(),r=s.find(function(l){return l.id===n[0]});if(!r)return;r.konuklar=(r.konuklar||[]).filter(function(l){return l.id!==n[1]}),r.konuklar.length||delete r.konuklar,fanEserlerimYaz(s),r.tur==="hikaye"&&typeof fanHikayeCiz=="function"&&fanHikayeCiz(),t()}});


/* Hidden identity editor for creator-owned E25 people. Identity data is a spoiler, not private data. */
(function () {
  'use strict';
  if (window.TF_SECRET_IDENTITIES_READY) return;
  window.TF_SECRET_IDENTITIES_READY = true;

  function kimlikleriTemizle(value) {
    return (Array.isArray(value) ? value : []).slice(0, 8).map(function (item) {
      return {
        ad: String(item && item.ad || '').trim().slice(0, 80),
        aciklama: String(item && item.aciklama || '').trim().slice(0, 1000)
      };
    }).filter(function (item) { return item.ad || item.aciklama; });
  }

  function kimlikSatirlariniAyir(value) {
    return kimlikleriTemizle(String(value || '').split(/\n+/).map(function (line) {
      line = line.trim();
      if (!line) return null;
      var colon = line.indexOf(':');
      return colon > -1
        ? { ad: line.slice(0, colon).trim(), aciklama: line.slice(colon + 1).trim() }
        : { ad: line, aciklama: '' };
    }).filter(Boolean));
  }

  function kimlikSatirlari(value) {
    return kimlikleriTemizle(value).map(function (item) {
      return item.ad + (item.aciklama ? ': ' + item.aciklama : '');
    }).join('\n');
  }

  function kacirKimlik(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function kimlikHtml(value) {
    var identities = kimlikleriTemizle(value);
    if (!identities.length) return '';
    return '<details class="kisi-gizli-kimlik"><summary>Gizli kimlik · spoiler (' + identities.length + ')</summary><dl>' +
      identities.map(function (item) {
        return '<dt>' + kacirKimlik(item.ad || 'Adsız kimlik') + '</dt>' +
          (item.aciklama ? '<dd>' + kacirKimlik(item.aciklama).replace(/\n/g, '<br>') + '</dd>' : '');
      }).join('') + '</dl></details>';
  }

  var kisiTemizleEski = window.kisiTemizle;
  if (typeof kisiTemizleEski === 'function') {
    window.kisiTemizle = function (person) {
      var clean = kisiTemizleEski(person);
      if (clean) clean.gizliKimlikler = kimlikleriTemizle(person && person.gizliKimlikler);
      return clean;
    };
  }

  var imzaMetniEski = window.kisiImzaMetni;
  if (typeof imzaMetniEski === 'function') {
    window.kisiImzaMetni = function (person) {
      var payload = JSON.parse(imzaMetniEski(person));
      var identities = kimlikleriTemizle(person && person.gizliKimlikler);
      /* Keep the original serialized shape for all legacy characters with no identities. */
      if (identities.length) payload.gizliKimlikler = identities.map(function (item) {
        return [item.ad, item.aciklama];
      });
      return JSON.stringify(payload);
    };
  }

  var formEski = window.kisiFormHtml;
  if (typeof formEski === 'function') {
    window.kisiFormHtml = function (person) {
      var html = formEski(person);
      if (html.indexOf('kisiGizliKimlikler') !== -1) return html;
      var field = '<label for="kisiGizliKimlikler">Gizli kimlikler · spoiler</label>' +
        '<textarea class="kod-giris arac-giris fan-uzun" id="kisiGizliKimlikler" rows="3" maxlength="8700" ' +
        'placeholder="Star Saver: L25’in sakladığı kimlik gibi. Her satıra bir kimlik yaz.">' +
        kacirKimlik(kimlikSatirlari(person && person.gizliKimlikler)) + '</textarea>' +
        '<p class="oyun-not">Her satır: kimlik adı: kısa açıklama. Profilde spoiler olarak açılır. Kişi dosyası paylaşıldığında bu metin de dosyaya eklenir; özel/şifreli bilgi değildir.</p>';
      return html.replace('<label for="kisiYazar">', field + '<label for="kisiYazar">');
    };
  }

  var kimlikKaydi = null;
  var imzalaEski = window.kisiImzala;
  if (typeof imzalaEski === 'function') {
    window.kisiImzala = async function (person) {
      if (person && person.tur === 'kisi' && kimlikKaydi !== null) {
        person.gizliKimlikler = kimlikKaydi;
      }
      return imzalaEski(person);
    };
  }

  var kaydetEski = window.kisiKaydet;
  if (typeof kaydetEski === 'function') {
    window.kisiKaydet = async function (id, data) {
      var field = document.querySelector('#kisiGizliKimlikler');
      var onceki = kimlikKaydi;
      kimlikKaydi = field ? kimlikSatirlariniAyir(field.value) : null;
      try { return await kaydetEski(id, data); }
      finally { kimlikKaydi = onceki; }
    };
  }

  var profilEski = window.kisiGovde;
  if (typeof profilEski === 'function') {
    window.kisiGovde = function (person, preview) {
      return profilEski(person, preview) + kimlikHtml(person && person.gizliKimlikler);
    };
  }

  var kartEski = window.kisiKartHtml;
  if (typeof kartEski === 'function') {
    window.kisiKartHtml = function (entry) {
      var html = kartEski(entry);
      var extra = kimlikHtml(entry && entry.e && entry.e.gizliKimlikler);
      var end = html.lastIndexOf('</div>');
      return !extra || end < 0 ? html : html.slice(0, end) + extra + html.slice(end);
    };
  }

  var konukEski = window.konukGovde;
  if (typeof konukEski === 'function') {
    window.konukGovde = function (story, preview) {
      var html = konukEski(story, preview);
      var guests = story && Array.isArray(story.konuklar) ? story.konuklar : [];
      if (!html || !guests.length) return html;
      var root = document.createElement('div');
      root.innerHTML = html;
      Array.prototype.forEach.call(root.querySelectorAll('.konuk'), function (card, index) {
        var guest = guests[index];
        var extra = kimlikHtml(guest && guest.gizliKimlikler);
        if (extra) card.insertAdjacentHTML('beforeend', extra);
      });
      return root.innerHTML;
    };
  }

  var konukDuzenEski = window.konukDuzenleyiciHtml;
  if (typeof konukDuzenEski === 'function') {
    window.konukDuzenleyiciHtml = function (story) {
      var html = konukDuzenEski(story);
      var guests = story && Array.isArray(story.konuklar) ? story.konuklar : [];
      if (!html || !guests.length) return html;
      var root = document.createElement('div');
      root.innerHTML = html;
      Array.prototype.forEach.call(root.querySelectorAll('.konuk'), function (card, index) {
        var guest = guests[index];
        var extra = kimlikHtml(guest && guest.gizliKimlikler);
        if (extra) card.insertAdjacentHTML('beforeend', extra);
      });
      return root.innerHTML;
    };
  }
}());
