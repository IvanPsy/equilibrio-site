# Equilibrio — Jekyll Site

Sito web di Equilibrio (equilibrio.ivanferrero.it), percorsi di psicoterapia online di Ivan Ferrero per la difficoltà di erezione su base psicologica e l'ansia da prestazione, e per l'uso problematico di pornografia.

## Struttura

```
├── _config.yml              # Variabili sito (author, whatsapp, gtag)
├── _layouts/
│   ├── default.html         # Layout base
│   └── thanks.html          # Layout pagine "grazie"
├── _includes/
│   ├── head.html            # <head>: meta, consenso, gtag caricato solo dopo il sì
│   ├── footer.html          # Albo, P.IVA, lavoro online, Codice, email, urgenze
│   ├── cookie-banner.html   # Banner GDPR
│   ├── contact-form.html    # Modulo di contatto (Apps Script, vedi testa del file)
│   ├── whatsapp-float.html  # Bottone WhatsApp fisso
│   ├── whatsapp-inline.html # WhatsApp alternativa al form
│   ├── inline-cta.html      # Blocco CTA riutilizzabile
│   ├── icon-whatsapp.svg    # SVG WhatsApp
│   └── icon-check.svg       # SVG checkmark
├── _sass/
│   ├── _variables.scss      # Design tokens
│   ├── _base.scss           # Reset, tipografia, layout
│   ├── _components.scss     # Bottoni, hero, form, FAQ, CTA
│   ├── _landing.scss        # Sezioni specifiche landing
│   └── _assessment.scss     # UI assessment completa
├── assets/
│   ├── css/main.scss        # Entry point SCSS
│   └── js/assessment.js     # Scoring BPS/IIEF-5/PHQ-2/GAD-2
├── index.html                        # Landing principale
├── autovalutazione/index.html         # Assessment 14 domande
├── grazie/index.html                  # Thank you (conversione)
├── disfunzione-erettile-psicologica/
│   ├── index.html                     # Landing DE psicogena
│   └── grazie.html                    # Thank you DE
```

## Build locale

```bash
bundle install
bundle exec jekyll serve
```

## Pubblicazione

- **GitHub Pages pubblica dal ramo `main`.** Quello che entra in `main` va in linea.
- **Il sito si invia da solo ogni ora dal Mac di Ivan** (salvataggio e invio automatici, elenco in `corpus/_sistema/AUTOMAZIONI.md`): una modifica lasciata nella cartella del Mac parte al giro successivo anche se nessuno la invia a mano.
- Il modulo di contatto non usa Netlify: posta su uno script Google (Apps Script) indicato in `_config.yml` (`contact_endpoint`).

## Regole per chi modifica

Prima di toccare una pagina, un modulo, il check-up o la guida: guardrail del progetto (`GUARDRAIL.md` nel retrobottega di Equilibrio) e lista dell'oggetto in `CONTROLLI.md` della skill `leggi-comunicazione`, più la lista «Per tutto».

**Punti fermi** (nel codice sono marcati con commenti «PUNTO FERMO»; per toglierne uno serve una decisione scritta di Ivan):
- la guida in alto nella landing principale: secondo bottone in cima, modulo subito dopo «Forse ti riconosci»;
- il check-up come prima uscita, con il modulo di contatto dopo il risultato; ordine, domande e bottoni del check-up non cambiano;
- il modulo di contatto: campi, casella del consenso, endpoint, conversioni ed eventi non si toccano; si possono cambiare solo i testi intorno;
- il testo di riconoscimento delle landing; il test che gira sul dispositivo; il patto «dopo, silenzio» delle email.

**Sempre:**
- nessuna promessa di esito, nessuna testimonianza, nessun «esperto», «specialista», «sessuologo», nessun «gratis» come richiamo, nessuna promessa di riservatezza assoluta;
- un cambiamento alla volta per le scommesse; le correzioni dovute (riservatezza, sicurezza, conformità, errori di fatto) si fanno subito, ciascuna con il suo commit;
- prima del consenso partono solo strumenti tecnici: niente tag di Google, niente caratteri da Google (sono in `assets/fonts/`). Il reCAPTCHA di SendFox sulle pagine della guida è un'eccezione nota, da decidere con Ivan;
- il testo già scritto dei link WhatsApp non nomina né la difficoltà né il servizio;
- contrasto del testo almeno 4,5 a 1, bottoni e link alti almeno 44 px.

**Come si prova** (entro 24 ore da ogni pubblicazione, divieto 8 del guardrail):
- da telefono (390 × 844), dalla posizione di chi arriva: prima schermata, banner dei cookie alla prima visita e dopo «Rifiuto»;
- se si tocca un pezzo condiviso (`_includes/`, `_layouts/`, `_sass/`), su tutte le pagine che lo usano;
- se si tocca un modulo, con un **invio vero** da telefono (contatto: deve comparire «Messaggio ricevuto» e arrivare l'email; guida: iscrizione, email di conferma, guida);
- con gli strumenti del browser: prima della scelta sui cookie nessuna richiesta verso googletagmanager, google-analytics, doubleclick, fonts.googleapis, fonts.gstatic.

## Form

Il form dell'assessment (`autovalutazione/index.html`) invia campi nascosti con i punteggi:
- `punteggio-bps` (0-10, soglia di screening >= 4)
- `punteggio-iief` (0-25 o N/A)
- `punteggio-phq` (0-6)
- `punteggio-gad` (0-6)
- `profilo` (stringa riassuntiva)
- `risposte` (JSON completo)

## Note

- Mobile-first design (breakpoint 768px)
- Consent Mode v2 in modalità di base: Google Ads e GA4 si caricano solo dopo il consenso
- Tutto lo scoring dell'assessment è client-side (nessun dato trasmesso prima del submit)
- Caratteri: Cormorant (titoli) e Source Sans 3 (testo), serviti da `assets/fonts/` (licenza OFL)
