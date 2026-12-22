# Měsíček – pohádky na dobrou noc

Webová aplikace na předčítání pohádek na dobrou noc. Poslouchá, co čteš, a u tučně vyznačených slov pouští zvuky. U některých míst hrají dlouhé zvuky na pozadí, například šumění potůčku.

- 8 pohádek se zvuky, obrázky ke scénám a kvízem
- pohádka na přání a editor vlastních pohádek
- oblíbené, řazení, záloha a přenos mezi zařízeními
- po první návštěvě funguje i bez internetu (kromě rozpoznávání řeči v Chrome)

## Jak to spustit

Stačí otevřít webovou adresu aplikace v Safari na iPhonu nebo v Chrome či Edge na počítači a Androidu. Na iPhonu si ji můžeš přidat na plochu: Sdílet → Přidat na plochu.

Rozpoznávání řeči dělá prohlížeč. Pokud nefunguje, stačí klepat na tučná slova a zvuky zahrají.

## Soubory

| Soubor | Co obsahuje |
|---|---|
| `index.html` | celá aplikace |
| `stories.js` | pohádky a kvízy |
| `sounds.js` | zvuky a melodie |
| `scenes.js` | obrázky ke scénám |
| `wizard.js` | pohádka na přání |
| `sw.js` | offline režim |
| `manifest.webmanifest`, ikony | aby šla aplikace přidat na plochu |
| `sounds/` | nahrávky zvířat a přírody (MP3) |

## Autoři zvuků

Zvuky zvířat a přírody jsou nahrávky z Wikimedia Commons pod licencemi CC BY, CC BY-SA a volné dílo. Pro aplikaci byly zkrácené a upravené, upravené nahrávky se šíří pod stejnou licencí jako originál. Úplný seznam autorů s odkazy je v aplikaci na konci hlavní stránky v části „Autoři zvuků“.

Pohádky jsou převyprávěné lidové náměty a vlastní příběhy.

## Obrázky na monitoru

Na počítači otevři Měsíčka a klikni na **Promítat na monitor** (nebo přidej na konec adresy `?platno`). Monitor ukáže QR kód a čtyřmístný kód. Stačí QR kód vyfotit iPhonem a klepnout na odkaz, nebo v pohádce klepnout na **Monitor** a kód napsat. Monitor pak podle čtení přepíná velké obrázky scén.

Spojení zajišťuje knihovna [PeerJS](https://peerjs.com) (licence MIT, soubor `peerjs.min.js`); QR kód kreslí knihovna qrcode-generator od Kazuhiko Arase (licence MIT, soubor `qrcode.min.js`) přes její veřejný spojovací server. Mezi mobilem a monitorem se posílá jen název pohádky, seznam scén a číslo slova, u kterého se čte. Žádný zvuk z mikrofonu ani text pohádky.
