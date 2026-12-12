/* Equilibrio – Assessment scoring logic
   BPS (Kraus et al., 2020: 5 item, risposte 0-2, totale 0-10, soglia di screening >= 4),
   funzione erettile (5 domande tratte dall'IIEF, Rosen 1997, finestra 4 settimane, lette con
   le soglie dell'IIEF-5, Rosen 1999: NON e' l'IIEF-5 e non va chiamata cosi' nei testi), PHQ-2, GAD-2.
   Tutto client-side: nessun dato lascia la pagina finche' la persona non apre il modulo Google
   (sendToGoogleForm), che porta punteggi, risposte e profilo nell'indirizzo. */

const answers = {};
const TOTAL_Q = 14;

function updateProgress() {
  const n = Object.keys(answers).length;
  document.getElementById('progressFill').style.width = ((n / TOTAL_Q) * 100) + '%';
  document.getElementById('progressText').textContent = n + ' di ' + TOTAL_Q;
}

document.querySelectorAll('.scale-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    const q = this.dataset.q;
    answers[q] = parseInt(this.dataset.val);
    document.querySelectorAll('.scale-btn[data-q="' + q + '"]').forEach(b => b.classList.remove('selected'));
    this.classList.add('selected');
    document.getElementById('errorMsg').style.display = 'none';
    updateProgress();
  });
});

document.querySelectorAll('.radio-option').forEach(opt => {
  opt.addEventListener('click', function () {
    const q = this.dataset.q;
    answers[q] = parseInt(this.dataset.val);
    document.querySelectorAll('.radio-option[data-q="' + q + '"]').forEach(o => o.classList.remove('selected'));
    this.classList.add('selected');
    document.getElementById('errorMsg').style.display = 'none';
    updateProgress();
  });
});

function calculateResults() {
  if (Object.keys(answers).length < TOTAL_Q) {
    document.getElementById('errorMsg').style.display = 'block';
    const allQs = ['b1','b2','b3','b4','b5','c1','c2','c3','c4','c5','d1','d2','e1','e2'];
    for (const q of allQs) {
      if (!(q in answers)) {
        const el = document.querySelector('[data-q="' + q + '"]');
        if (el) el.closest('.question-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;
      }
    }
    return;
  }

  /* ── Scoring ── */
  const bps = answers.b1 + answers.b2 + answers.b3 + answers.b4 + answers.b5;
  const iiefItems = [answers.c1, answers.c2, answers.c3, answers.c4, answers.c5];
  const iiefAllZero = iiefItems.every(v => v === 0);
  /* 16/09/2026: bastano zeri parziali ("non ho avuto attivita'" / "non ho tentato rapporti")
     per rendere l'IIEF-5 non classificabile. Prima solo il caso tutti-zero era gestito:
     con zeri parziali la somma scendeva sotto il minimo teorico di 5 e il report
     dichiarava "difficolta' significative", PIED compresa. */
  const iiefPartialZero = !iiefAllZero && iiefItems.some(v => v === 0);
  const iiefNA = iiefAllZero || iiefPartialZero;
  const iief = iiefItems.reduce((s, v) => s + v, 0);
  const phq = answers.d1 + answers.d2;
  const gad = answers.e1 + answers.e2;

  /* ── Bande BPS ── */
  /* Due soli esiti, come nel paper originale (Kraus et al., 2020): totale 0-10,
     screening positivo da 4 in su. Gli autori invitano a interpretare la soglia con cautela. */
  const bpsPositive = bps >= 4;
  const bpsBand = bpsPositive ? 'positivo' : 'basso';
  const bpsBandLabel = bpsPositive ? 'Screening positivo: merita un approfondimento' : 'Sotto la soglia di screening';
  const bpsBandShort = bpsPositive ? 'Screening positivo' : 'Sotto la soglia';
  const bpsBandClass = bpsPositive ? 'band-yellow' : 'band-green';

  /* ── Bande funzione erettile (soglie della versione breve, nomi neutri dal 12/12/2026) ── */
  let iiefBand, iiefBandLabel, iiefBandClass;
  if (iiefAllZero) { iiefBand = 'noactivity'; iiefBandLabel = 'Nessun rapporto nel periodo'; iiefBandClass = 'band-neutral'; }
  else if (iiefPartialZero) { iiefBand = 'nonclassificabile'; iiefBandLabel = 'Non classificabile'; iiefBandClass = 'band-neutral'; }
  else if (iief >= 22) { iiefBand = 'normale'; iiefBandLabel = 'Nessuna difficoltà rilevante'; iiefBandClass = 'band-neutral'; }
  else if (iief >= 17) { iiefBand = 'lieve'; iiefBandLabel = 'Difficoltà lieve'; iiefBandClass = 'band-neutral'; }
  else if (iief >= 12) { iiefBand = 'moderata'; iiefBandLabel = 'Difficoltà lieve-moderata'; iiefBandClass = 'band-neutral'; }
  else { iiefBand = 'severa'; iiefBandLabel = 'Difficoltà moderata o più marcata'; iiefBandClass = 'band-neutral'; }

  /* ── Bande PHQ-2 / GAD-2 ── */
  const phqFlag = phq >= 3;
  const phqBandLabel = phqFlag ? 'Segnale presente' : 'Nella norma';
  const phqBandClass = phqFlag ? 'band-yellow' : 'band-green';
  const gadFlag = gad >= 3;
  const gadBandLabel = gadFlag ? 'Segnale presente' : 'Nella norma';
  const gadBandClass = gadFlag ? 'band-yellow' : 'band-green';

  const iiefDisplay = iiefNA ? '\u2014' : iief;
  const iiefMaxDisplay = iiefNA ? '' : '/ 25';

  /* ── Score cards ── */
  document.getElementById('scoresGrid').innerHTML =
    '<div class="score-card"><div class="score-card-label">Pornografia</div><div class="score-card-number">' + bps + '<span class="score-card-max"> / 10</span></div><div class="score-card-band ' + bpsBandClass + '">' + bpsBandLabel + '</div></div>' +
    '<div class="score-card"><div class="score-card-label">Funzione erettile</div><div class="score-card-number">' + iiefDisplay + '<span class="score-card-max"> ' + iiefMaxDisplay + '</span></div><div class="score-card-band ' + iiefBandClass + '">' + iiefBandLabel + '</div></div>' +
    '<div class="score-card"><div class="score-card-label">Umore</div><div class="score-card-number">' + phq + '<span class="score-card-max"> / 6</span></div><div class="score-card-band ' + phqBandClass + '">' + phqBandLabel + '</div></div>' +
    '<div class="score-card"><div class="score-card-label">Ansia</div><div class="score-card-number">' + gad + '<span class="score-card-max"> / 6</span></div><div class="score-card-band ' + gadBandClass + '">' + gadBandLabel + '</div></div>';

  /* ── Report narrativo ── */
  let r = '';

  // BPS
  r += '<div class="report-section"><h2>Pornografia: cosa indicano le tue risposte</h2>';
  if (bpsBand === 'basso') {
    r += '<p>Il tuo punteggio (' + bps + '/10) si colloca sotto la soglia di screening: negli ultimi sei mesi le tue risposte non mostrano segnali che, secondo i parametri di questo strumento, richiedano un approfondimento.</p><p>Tuttavia, se qualcosa ti ha portato a fare questo assessment (un dubbio, un disagio, una situazione che ti preoccupa), quel segnale merita attenzione. Il fatto di cercare informazioni è già un atto di consapevolezza importante.</p>';
  } else {
    r += '<p>Il tuo punteggio (' + bps + '/10) raggiunge o supera la soglia di screening (4 o più): le tue risposte indicano che il tuo rapporto con la pornografia merita un approfondimento. Non è una diagnosi e non dice che qualcosa in te sia rotto: è un\'indicazione che c\'è un pattern che vale la pena guardare da vicino.</p><p>Per un risultato come il tuo esistono percorsi strutturati, e gli studi dicono come sono andati su gruppi di persone, non come andrà a te. Aver risposto con sincerità a queste domande è già un passo che hai fatto tu.</p>';
    if (answers.b4 === 2) {
      r += '<div class="report-highlight"><p>In particolare, emerge un uso della pornografia per far fronte a emozioni intense. È un\'informazione utile: quando un comportamento diventa il modo principale per reggere lo stress o la tristezza, vale la pena guardare anche le emozioni che sta tenendo a bada, non solo il comportamento.</p></div>';
    }
    if (answers.b2 === 2 || answers.b3 === 2) {
      r += '<div class="report-highlight"><p>Segnali una difficoltà nel controllo volontario, la sensazione di non riuscire a ridurre o a resistere agli impulsi anche quando vorresti. Non è una questione di forza di volontà: è qualcosa che si può guardare con calma, senza giudizio, per capire in quali momenti l\'impulso si fa più forte.</p></div>';
    }
  }
  r += '<p><em>Il Brief Pornography Screen è uno strumento di screening, non una diagnosi: gli autori stessi invitano a interpretare la soglia con prudenza.</em></p>';
  r += '</div>';

  // IIEF
  r += '<div class="report-section"><h2>Funzione sessuale: cosa emerge</h2>';
  if (iiefAllZero) {
    r += '<p>Hai indicato di non aver avuto attività sessuale nel periodo di riferimento. Questo dato in sé non è un problema, ci possono essere molte ragioni.</p>';
    if (bpsBand !== 'basso') {
      r += '<div class="report-highlight"><p>A volte, quando l\'uso della pornografia pesa, l\'intimità con un\'altra persona si dirada; altre volte le ragioni sono diverse, il desiderio, la coppia, la salute. Queste risposte non dicono quale vale per te: è un aspetto che si può esplorare con calma.</p></div>';
    }
  } else if (iiefBand === 'nonclassificabile') {
    r += '<p>Hai indicato che in parte del periodo non ci sono stati rapporti o tentativi. Il questionario sull\'erezione, per come è costruito, misura cosa succede quando si prova: con queste risposte non produce un punteggio affidabile, e per questo non te ne mostro uno.</p><p>Non è un dato negativo né rassicurante: è una domanda aperta. Capire perché i tentativi si sono diradati (desiderio, tensione, evitamento, fattori di coppia o medici) conta più di qualunque numero.</p>';
  } else if (iiefBand === 'normale') {
    r += '<p>Il tuo punteggio è ' + iief + ' su 25: nelle ultime quattro settimane hai indicato che l\'erezione c\'è stata e si è mantenuta quasi sempre.</p>';
    if (bpsBand !== 'basso') {
      r += '<p>Le tue risposte dicono che l\'uso della pornografia ti pesa, mentre l\'erezione funziona. Se c\'è un effetto sulla vita sessuale, può farsi vedere in altri modi (il desiderio, la soddisfazione, la vicinanza con l\'altra persona), oppure non esserci: se ne può parlare.</p>';
    }
  } else if (iiefBand === 'lieve') {
    r += '<p>Il tuo punteggio è ' + iief + ' su 25: nelle ultime quattro settimane hai indicato che l\'erezione c\'è stata spesso, ma non sempre come avresti voluto. In alcune occasioni è mancata o non si è mantenuta.</p>';
    if (bpsBand !== 'basso') {
      r += '<div class="report-highlight"><p>Un uso della pornografia che pesa e qualche difficoltà di erezione possono presentarsi insieme. Una delle ipotesi descritte è che l\'eccitazione si abitui a stimoli molto intensi e sempre nuovi; ma queste risposte non dicono se è così per te, e la difficoltà può avere anche altre ragioni, fisiche comprese. Per capirlo servono una visita medica e una valutazione.</p></div>';
    } else {
      r += '<p>Queste risposte non dicono da dove viene la difficoltà: dicono quanto spesso è successo, non perché, e la causa può essere fisica, psicologica o le due cose insieme. Per capirla servono una visita medica e una valutazione.</p>';
    }
  } else {
    r += '<p>Il tuo punteggio è ' + iief + ' su 25: nelle ultime quattro settimane hai indicato che l\'erezione è mancata o non si è mantenuta ' + (iiefBand === 'moderata' ? 'in una parte importante delle occasioni' : 'in molte occasioni, spesso nella maggior parte') + '.</p>';
    if (bpsBand !== 'basso') {
      r += '<div class="report-highlight"><p>Se l\'erezione c\'è da solo o con la pornografia e con una persona fa più fatica, una delle ipotesi è che a pesare siano l\'attenzione e l\'abitudine a un certo tipo di eccitazione. C\'è chi lo chiama PIED, ma non è una diagnosi riconosciuta, e queste risposte non dicono se è il tuo caso: una visita medica resta il modo per escludere una causa fisica.</p></div>';
    } else {
      r += '<p>Queste risposte non dicono da dove viene la difficoltà: dicono quanto spesso è successo, non perché, e la causa può essere fisica, psicologica o le due cose insieme. Per capirla servono una visita medica e una valutazione.</p>';
    }
    if (iief <= 10) {
      r += '<div class="report-highlight"><p>Con un punteggio così, se non l\'hai già fatta, una visita dal medico o dall\'andrologo è il primo passo per escludere una causa fisica. Medico e lavoro psicologico non si escludono: si completano.</p></div>';
    }
  }
  r += '</div>';

  // Contesto emotivo
  r += '<div class="report-section"><h2>Il contesto emotivo</h2>';
  if (!phqFlag && !gadFlag) {
    r += '<p>I tuoi punteggi nell\'area dell\'umore (' + phq + '/6) e dell\'ansia (' + gad + '/6) non presentano segnali di particolare sofferenza emotiva nelle ultime due settimane. Questo è un buon punto di partenza.</p>';
  } else if (phqFlag && !gadFlag) {
    r += '<p>Il tuo punteggio nell\'area dell\'umore (' + phq + '/6) dice che nelle ultime due settimane ti è capitato più volte di avere poco interesse per le cose o di sentirti giù. Non è una diagnosi, ma è un segnale da prendere sul serio.</p>';
    if (bpsBand !== 'basso') {
      r += '<p>Umore e comportamento sessuale si influenzano a vicenda: un tono dell\'umore basso può portare a cercare sollievo nella pornografia, e un uso della pornografia che pesa può alimentare sensi di colpa e scoraggiamento. Capire quale viene prima è importante per definire il punto di partenza del lavoro.</p>';
    }
    if (phq >= 5) {
      r += '<div class="report-highlight"><p>Il tuo livello di sofferenza emotiva merita attenzione prioritaria. Prima ancora del lavoro sul comportamento, è importante capire come stai, e se c\'è bisogno di un supporto specifico su questo fronte.</p></div>';
    }
    r += '<div class="report-highlight report-urgenze"><p>Se in questi giorni ti capita di pensare di farti del male o di non farcela, non aspettare di leggere altro: per un\'emergenza chiama il <a href="tel:112"><strong>112</strong></a>; se hai bisogno di parlare subito con qualcuno, il <strong>Telefono Amico Italia</strong> risponde allo <a href="tel:+390223272327"><strong>02 2327 2327</strong></a>.</p></div>';
  } else if (!phqFlag && gadFlag) {
    r += '<p>Il tuo punteggio nell\'area dell\'ansia (' + gad + '/6) indica un livello di tensione e preoccupazione sopra la norma nelle ultime settimane.</p>';
    if (iiefBand !== 'normale' && iiefBand !== 'noactivity' && iiefBand !== 'nonclassificabile') {
      r += '<div class="report-highlight"><p>Ansia ed erezione si influenzano a vicenda: la preoccupazione di non andare bene può rendere più difficile l\'erezione, e ogni difficoltà alimenta la preoccupazione. Queste risposte non dicono se è questo che succede a te, ma è una delle cose che vale la pena guardare.</p></div>';
    }
  } else {
    r += '<p>I tuoi punteggi mostrano segnali sia nell\'area dell\'umore (' + phq + '/6) che in quella dell\'ansia (' + gad + '/6). Questo indica un livello di sofferenza emotiva che va ascoltato.</p><div class="report-highlight"><p>Quando umore e ansia sono coinvolti insieme, a volte la pornografia diventa un modo per reggere un malessere più ampio. Se ti ritrovi in questa descrizione, ha senso partire da come stai, non solo dal comportamento.</p></div>' +
      '<div class="report-highlight report-urgenze"><p>Se in questi giorni ti capita di pensare di farti del male o di non farcela, non aspettare di leggere altro: per un\'emergenza chiama il <a href="tel:112"><strong>112</strong></a>; se hai bisogno di parlare subito con qualcuno, il <strong>Telefono Amico Italia</strong> risponde allo <a href="tel:+390223272327"><strong>02 2327 2327</strong></a>.</p></div>';
  }
  r += '</div>';

  // Cross-referencing
  r += '<div class="next-steps"><h2>Cosa significano questi risultati insieme</h2>';
  if (bpsBand === 'positivo' && (iiefBand === 'lieve' || iiefBand === 'moderata' || iiefBand === 'severa')) {
    r += '<p>Il tuo profilo mostra due cose che possono andare insieme: un uso della pornografia che ti pesa e una difficoltà di erezione. Ha senso guardarle insieme, senza dare per scontato che una sia la causa dell\'altra. Nessun test dice come andrà, ma dice da dove si può cominciare.</p>';
  } else if (bpsBand === 'basso' && (iiefBand === 'moderata' || iiefBand === 'severa')) {
    r += '<p>Le tue risposte indicano una difficoltà di erezione, mentre l\'uso della pornografia resta sotto la soglia di questo strumento. Da dove venga la difficoltà queste risposte non lo dicono: una visita medica e una valutazione possono aiutare a capire con calma che cosa sta succedendo.</p>';
  } else if (bpsBand !== 'basso' && iiefBand === 'normale') {
    r += '<p>Il tuo profilo mostra un uso della pornografia che ti pesa, mentre l\'erezione funziona. Il pattern che emerge merita un\'occhiata, e si può guardare con calma, quando ti sembra il momento.</p>';
  } else if (bpsBand === 'basso' && (iiefBand === 'normale' || iiefBand === 'noactivity' || iiefBand === 'nonclassificabile')) {
    r += '<p>Dai punteggi non emergono criticità evidenti. Se hai fatto questo assessment, però, è perché qualcosa ti ha portato a cercare (e questo merita rispetto e attenzione, indipendentemente dai numeri).</p>';
  } else {
    r += '<p>Il tuo profilo presenta elementi su più dimensioni che meritano un\'analisi più approfondita. I numeri da soli raccontano una parte della storia (quello che manca è il contesto: la tua storia, la tua situazione attuale, cosa funziona e cosa no).</p>';
  }
  r += '<p>Questo test ti dà un primo quadro, orientativo e non diagnostico. Un colloquio permette di leggere questi dati alla luce della tua esperienza concreta, e di capire con calma che cosa sta succedendo e che cosa si può fare.</p></div>';

  r += '<div class="report-source"><p>Strumenti utilizzati: <em>Brief Pornography Screen</em> (Kraus et al., 2020), cinque domande tratte dall\'<em>International Index of Erectile Function</em> (Rosen et al., 1997), riferite alle ultime quattro settimane e lette con le soglie della sua versione breve (Rosen et al., 1999): per questa parte il risultato è orientativo e non è un punteggio validato, <em>Patient Health Questionnaire-2</em> (Kroenke et al., 2003), <em>Generalized Anxiety Disorder-2</em> (Kroenke et al., 2007). Questo assessment non sostituisce una valutazione clinica.</p></div>';

  document.getElementById('reportBody').innerHTML = r;

  /* ── Store data for Google Form ── */
  window._assessmentData = {
    punteggi: 'BPS:' + bps + '/10 IIEF:' + (iiefNA ? 'N/A' : iief + '/25') + ' PHQ:' + phq + '/6 GAD:' + gad + '/6',
    risposte: JSON.stringify(answers),
    profilo: 'BPS:' + bps + '(' + bpsBandShort + ') IIEF:' + (iiefNA ? 'N/A' : iief) + '(' + iiefBandLabel + ') PHQ:' + phq + '(' + phqBandLabel + ') GAD:' + gad + '(' + gadBandLabel + ')'
  };

  /* ── Conversion tracking: assessment completato ──
     ATTENZIONE (19/08/2026): questa etichetta e' CONDIVISA con il completamento
     del test DE (autovalutazione-de/index.html). In Google Ads i due
     completamenti cadono nella stessa azione di conversione e non sono
     separabili. La separazione esiste solo in GA4, tramite i due eventi
     test_ppu_completato e test_de_completato. Se il cancello deve misurare il
     solo funnel DE, va creata una seconda azione in Ads. */
  if (typeof gtag === 'function') {
    gtag('event', 'conversion', {
      'send_to': 'AW-1004214539/zENhCO3HzoAcEIuy7N4D',
      'value': 1.0,
      'currency': 'EUR'
    });
    /* Evento GA4 senza parametri: nessun punteggio, nessuna fascia.
       Serve solo a distinguere questo completamento da quello del test DE. */
    gtag('event', 'test_ppu_completato');
  }

  /* ── UI switch ── */
  document.getElementById('assessmentWrapper').style.display = 'none';
  document.getElementById('resultsWrapper').style.display = 'block';
  document.getElementById('resultCta').style.display = 'block';
  document.getElementById('progressBar').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── Google Form redirect ── */
function sendToGoogleForm() {
  var nome = (document.getElementById('ctaNome').value || '').trim();
  var cognome = (document.getElementById('ctaCognome').value || '').trim();
  var email = (document.getElementById('ctaEmail').value || '').trim();
  if (!email) {
    document.getElementById('ctaError').style.display = 'block';
    return;
  }
  document.getElementById('ctaError').style.display = 'none';

  /* 12/12/2026: la conversione qui sotto parte al CLIC, prima di sapere se la
     persona invierà il modulo Google. Lasciata com'è (tracciamento: decisione di
     Ivan), segnalata nel rapporto dell'esecuzione del 12/12.
     ── 26/08/2026 (prompt-08): rimosse le conversioni avanzate. ──
     Mandavano l'indirizzo email a Google insieme a una conversione che parte
     da un percorso su uso problematico di pornografia: un identificativo
     legato a un dato di salute. Il commento precedente dichiarava anche di
     voler attribuire "anche quando il cookie consent è negato", che è
     esattamente la cosa che il consenso serve a impedire.
     `/privacy/` dichiara dal 26/08 che l'email non viene trasmessa a Google:
     questa riga la renderebbe falsa. */
  if (typeof gtag === 'function') {
    gtag('event', 'conversion', {
      'send_to': 'AW-1004214539/rjxoCOrHzoAcEIuy7N4D',
      'value': 5.0,
      'currency': 'EUR'
    });
  }

  var quando = document.getElementById('ctaQuando').value;
  var eta = (document.getElementById('ctaEta').value || '').trim();
  var relazione = document.getElementById('ctaRelazione').value;
  var partner = document.getElementById('ctaPartner').value;
  var aiuto = document.getElementById('ctaAiuto').value;
  var perche = (document.getElementById('ctaPerche').value || '').trim();
  var data = window._assessmentData || {};
  var baseUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSffFim5dyVsnQRzrU5jARNDuFFkJAJSiwt3RJsAzDrm3Q5URg/viewform?usp=pp_url';
  var url = baseUrl
    + '&entry.505395232=' + encodeURIComponent(nome)
    + '&entry.338654322=' + encodeURIComponent(cognome)
    + '&entry.165398742=' + encodeURIComponent(email)
    + '&entry.499482887=' + encodeURIComponent(quando)
    + '&entry.1864579851=' + encodeURIComponent(eta)
    + '&entry.185807262=' + encodeURIComponent(relazione)
    + '&entry.1932324362=' + encodeURIComponent(partner)
    + '&entry.1212788347=' + encodeURIComponent(aiuto)
    + '&entry.1497780864=' + encodeURIComponent(perche)
    + '&entry.1233088920=' + encodeURIComponent(data.punteggi || '')
    + '&entry.95763489=' + encodeURIComponent(data.risposte || '')
    + '&entry.981953841=' + encodeURIComponent(data.profilo || '');
  window.open(url, '_blank', 'noopener');
}
