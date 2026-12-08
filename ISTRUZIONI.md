# Sentieri della Natura – installazione dell'app

La cartella contiene:

| Cosa | A cosa serve |
|---|---|
| `sito/` | L'app completa, da mettere online così com'è |
| `supabase-schema.sql` | Lo script per creare la classifica online (parte 2) |
| `ISTRUZIONI.md` | Questo file |

Il gioco funziona anche senza la parte 2: in quel caso manca solo la classifica con gli amici.

---

## 1. Mettere l'app online (circa 10 minuti, gratis)

L'app è un sito "statico": basta un servizio di hosting gratuito con indirizzo **https**. Senza https, l'installazione e il gioco offline non funzionano.

**Strada più semplice: Netlify**
1. Create un account gratuito su netlify.com.
2. Aprite la pagina "Netlify Drop" (app.netlify.com/drop).
3. Trascinate lì **la cartella `sito`** (non il file zip e non la cartella che la contiene).
4. Dopo qualche secondo Netlify vi dà un indirizzo, ad esempio `https://qualcosa.netlify.app`. Potete cambiarlo nelle impostazioni del sito ("Site configuration" → "Change site name").

**In alternativa: GitHub Pages.** Caricate il contenuto di `sito/` in un repository e attivate Pages dalle impostazioni del repository. L'app funziona anche dentro una sottocartella, ad esempio `https://nome.github.io/sentieri/`.

### Aggiornamenti
Per pubblicare una nuova versione ricaricate la cartella `sito` aggiornata. Su Netlify si fa nella scheda "Deploys" del sito, trascinando di nuovo la cartella. I dispositivi ricevono l'aggiornamento la volta dopo che aprono l'app con internet.

---

## 2. Classifica online con gli amici (circa 15 minuti, gratis)

> **Già fatto per voi:** questo pacchetto è collegato al progetto Supabase **"sentieri"** (regione Francoforte, organizzazione "Sentieri della Natura") del vostro account. Gli accessi anonimi sono attivi e lo script è installato. I passaggi qui sotto servono solo per rifare la configurazione su un altro progetto.

La classifica usa **Supabase**, un servizio di database con piano gratuito. La configurazione si fa una volta sola e vale per tutte le famiglie che usano lo stesso indirizzo dell'app.

1. **Create il progetto.** Fate un account su supabase.com e create un nuovo progetto ("New project"):
   - **Nome:** a piacere, per esempio `sentieri`.
   - **Password del database:** generatela e conservatela. L'app non la usa.
   - **Regione:** scegliete una regione europea, per esempio Frankfurt, così i dati restano nell'Unione Europea.
2. **Permettete gli accessi anonimi.** Nel menu **Authentication** cercate la pagina dei metodi di accesso (di solito "Sign In / Providers"). Attivate **"Allow anonymous sign-ins"** e salvate.
   - Così ogni tablet o telefono ottiene un'identità anonima.
   - Non servono email, nomi o password per i bambini.
3. **Create la classifica nel database.**
   - Aprite **SQL Editor** e create una nuova query ("New query").
   - Incollate tutto il contenuto del file `supabase-schema.sql` e premete **Run**.
   - Deve comparire "Success". Lo script si può rieseguire senza perdere dati.
4. **Copiate le due informazioni di collegamento.** Le trovate nelle impostazioni del progetto (Project Settings), nelle pagine "Data API" e "API Keys":
   - **Project URL**, per esempio `https://abcdefgh.supabase.co`;
   - la **chiave pubblica**, chiamata "publishable" (inizia con `sb_publishable_`) oppure, nei progetti meno recenti, "anon".

   Non usate mai la chiave "secret" o "service_role": quella deve restare privata.
5. **Collegate l'app.** Aprite `sito/config.js` con un editor di testo (Blocco note, TextEdit in modalità testo semplice) e incollate i due valori tra le virgolette:
   ```js
   window.SN_CONFIG = {
     supabaseUrl: "https://abcdefgh.supabase.co",
     supabaseKey: "sb_publishable_..."
   };
   ```
6. **Ripubblicate la cartella `sito`**, come nella parte 1.

> **Nota sul piano gratuito:** Supabase mette in pausa i progetti gratuiti che restano inutilizzati per circa una settimana. Se la classifica smette di rispondere, entrate su supabase.com e riattivate il progetto ("Restore"). Il gioco intanto continua a funzionare.

### Come la usano i genitori
1. **Entrare nell'area genitori.** Nell'app toccate 🔒 **Area genitori**, rispondete alla moltiplicazione e scegliete un PIN.
2. **Accendere le classifiche.** Attivate **"Partecipa alle classifiche"**.
3. **Creare o raggiungere una classifica.**
   - Una famiglia crea la classifica e comunica il **codice di 6 lettere** solo ai genitori che conosce.
   - Le altre famiglie inseriscono il codice in "Unisciti alla classifica di un'altra famiglia".
4. **Approvare le richieste.** Il genitore che ha creato la classifica le vede nell'area genitori e sceglie **Approva** o **Rifiuta**. Può anche togliere chi è già dentro.

### Quali dati vanno online
- **Cosa compare:** un soprannome scelto da una lista fissa (per esempio "Lontra Argento"), un avatar animale, i punti, le stelle e il numero di carte. Il server rifiuta qualsiasi altro nome.
- **Cosa non c'è:** nessuna email, nessun nome vero, nessuna foto, nessuna chat. Ogni dispositivo è anonimo.
- **Chi vede i punteggi:** solo chi è stato approvato nella stessa classifica.
- **Finché le classifiche sono spente** l'app non si collega mai al server.
- **Cancellare i dati:** nell'area genitori, **"Cancella i dati online di questo dispositivo"** elimina soprannome, punteggi online e l'eventuale classifica creata.

---

## 3. Installare l'app sui dispositivi

Aprite l'indirizzo del sito, poi:
- **iPhone / iPad:** con **Safari** toccate **Condividi** (il quadrato con la freccia) e poi **"Aggiungi alla schermata Home"**.
- **Android:** con **Chrome** toccate **"Installa app"**: compare da solo oppure si trova nel menu ⋮. L'area genitori ha anche un pulsante **📲 Installa l'app**.
- **Computer:** Chrome ed Edge mostrano un'icona di installazione nella barra degli indirizzi.

### Giocare senza internet
- **Subito dopo la prima apertura con internet:** il gioco, le foto e la voce sono già salvati sul dispositivo (circa 13 MB).
- **I modelli 3D** si salvano la prima volta che si guarda un animale.
- **Per averli tutti subito:** nell'area genitori toccate **"⬇️ Scarica i modelli 3D per giocare senza internet"** (circa 40 MB; meglio con il Wi-Fi).
- **Senza internet** i punteggi restano sul dispositivo e la classifica si aggiorna appena torna la connessione.
