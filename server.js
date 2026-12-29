// De API van mijn AR-racegame.
// Een API is een adres waar de app gegevens opvraagt. Hier: de lijst met auto's en hun 3D-modellen.
//
//   GET /api/autos        -> lijst van alle auto's (naam, kleur, snelheid, wendbaarheid, link naar het model)
//   GET /api/autos/:id    -> één auto
//   GET /models/<naam>.glb -> het 3D-model zelf
const express = require('express');
const path = require('path');
const autos = require('./autos.json');

const app = express();
app.set('trust proxy', true);                 // achter een hostingdienst klopt dan het https-adres
const PORT = process.env.PORT || 3000;        // de hostingdienst bepaalt de poort via PORT

// Maakt van een auto uit autos.json het antwoord: dezelfde gegevens plus de volledige link naar het model
function metModelUrl(req, auto) {
  const basis = req.protocol + '://' + req.get('host');
  return { ...auto, modelUrl: basis + '/models/' + auto.model };
}

app.get('/', (req, res) => {
  res.json({ naam: 'AR Race API', autos: '/api/autos' });
});

app.get('/api/autos', (req, res) => {
  res.json(autos.map(a => metModelUrl(req, a)));
});

app.get('/api/autos/:id', (req, res) => {
  const auto = autos.find(a => a.id === req.params.id);
  if (!auto) return res.status(404).json({ fout: 'Auto niet gevonden' });
  res.json(metModelUrl(req, auto));
});

// De 3D-modellen zijn gewone bestanden in de map models
app.use('/models', express.static(path.join(__dirname, 'models'), {
  setHeaders: (res) => res.setHeader('Content-Type', 'model/gltf-binary')
}));

app.listen(PORT, () => console.log('AR Race API draait op poort ' + PORT));
