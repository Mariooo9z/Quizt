# Ripasso

Quiz a risposta multipla per studiare.

## Avvio

```bash
npm install
```

```bash
npm start
```

## Domande

Ogni file in `src/data` è una materia: il nome del file è il nome mostrato nell'app.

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

## Aggiungere o modificare le domande

1. Nell'app, aggiungi o modifica le domande. Le modifiche restano **solo nel browser**.
2. In "Domande", scegli la materia e premi **Esporta**.
3. Metti il file in `src/data`, sostituendo quello con lo stesso nome.
4. Fai commit e push, poi pubblica di nuovo l'app.

Quando il file pubblicato coincide con le modifiche locali, l'avviso "da esportare" sparisce.
Per eliminare una materia ovunque, cancella il suo file da `src/data`.

I punteggi restano nel browser e non vengono esportati.
