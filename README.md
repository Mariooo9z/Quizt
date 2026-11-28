# Ripasso

Quiz a risposta multipla per studiare.

## Avvio

```bash
npm install
```

```bash
npm start
```

## Materie, capitoli e domande

Le cartelle in `src/data` sono le materie, i file al loro interno i capitoli.
Nomi di cartella e di file sono quelli mostrati nell'app.

```text
src/data/
  Farmacologia/
    Membrane.json
    Appunti.json
```

```json
[
  {
    "question": "In che anno cadde il Muro di Berlino?",
    "options": ["1985", "1989", "1991"],
    "correctAnswer": "1989"
  }
]
```

Servono da 2 a 10 risposte diverse e `correctAnswer` deve essere identica a una di esse.
Le domande che non rispettano il formato compaiono nella lista come "da correggere"
e restano escluse dai quiz.

## Quiz su più argomenti

Il pulsante **Quiz** in "Materie" permette di scegliere più capitoli, anche di materie diverse.
Il totale viene diviso in parti uguali e ogni numero si può ritoccare. Il risultato mostra il
dettaglio per argomento e nella cronologia compare come "Quiz misto", senza cambiare l'ultimo
punteggio dei singoli capitoli. Scegliendo un solo capitolo vale come un normale quiz.

## Aggiungere o modificare le domande

1. Nell'app crea la materia e il capitolo, poi aggiungi le domande dalla scheda del capitolo.
   Le modifiche restano **solo nel browser**, comprese materie e capitoli ancora vuoti.
2. In "Domande", scegli materia e capitolo e premi **Esporta**.
3. Metti il file in `src/data/<Materia>`, sostituendo quello con lo stesso nome.
4. Fai commit e push, poi pubblica di nuovo l'app.

### Tutte le modifiche insieme

**Esporta modifiche** scarica uno ZIP con i capitoli nuovi e modificati, già nelle loro cartelle.
Dalla cartella del progetto, con il nome mostrato dall'app:

```bash
unzip -o ~/Downloads/ripasso-modifiche-AAAAMMGG-OOMMSS.zip -d .
```

Il comando sostituisce solo i file presenti nello ZIP. Non trascinare le cartelle dal Finder:
"Sostituisci" cancellerebbe gli altri capitoli. Poi fai commit, push e pubblica di nuovo.

I capitoli eliminati vanno cancellati a mano. Quelli modificati sia nell'app sia nel repository
non entrano nello ZIP: controllali ed esportali uno alla volta.

Quando il file pubblicato coincide con le modifiche locali, l'avviso "da esportare" sparisce.
Per eliminare un capitolo ovunque, cancella il suo file.

I punteggi restano nel browser e non vengono esportati.
