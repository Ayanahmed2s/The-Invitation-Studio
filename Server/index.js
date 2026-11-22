// require('dotenv').config();
// const express = require('express');
// const helmet = require('helmet');
// const rateLimit = require('express-rate-limit');
// const path = require('path');
// const db = require('./db');
// const { login, requireAdmin } = require('./auth');
 
// const app = express();
// app.use(helmet({ contentSecurityPolicy: false })); // CSP off so iframes of other sites can load
// app.use(express.json({ limit: '100kb' }));
 
// app.post('/api/admin/login', rateLimit({ windowMs: 15*60*1000, max: 5 }), login);
 
// app.get('/api/items', (req, res) => {
//   const rows = db.prepare(
//     "SELECT * FROM items WHERE status='live' ORDER BY featured DESC, sort_order, id DESC"
//   ).all();
//   res.json(rows);
// });
 
// // ...remaining public routes, then:
// app.use('/api/admin', requireAdmin);   // everything below this line needs the token
// // ...admin routes
 
// // Production: serve the built React app
// app.use(express.static(path.join(__dirname, '../client/dist')));
// app.use((req, res) => res.sendFile(path.join(__dirname, '../client/dist/index.html')));
//   app.use('/api', require('./public'))
// app.listen(process.env.PORT || 3001);

require('dotenv').config();
const express = require('express');

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { login, requireAdmin } = require('./auth');
 
const app = express();
app.set('trust proxy', 1);

app.use(helmet({ contentSecurityPolicy: false })); // CSP off so iframes of other sites can load
app.use(express.json({ limit: '100kb' }));
 
app.post('/api/admin/login', rateLimit({ windowMs: 15*60*1000, max: 5 }), login);
app.use('/api', require('./public'));
 
app.use('/api/admin', requireAdmin, require('./admin'));
 
// Production: serve the built React app
app.use(express.static(path.join(__dirname, '../client/dist')));
app.use((req, res) => res.sendFile(path.join(__dirname, '../client/dist/index.html')));
 
module.exports = app;
if (require.main === module) {
  app.listen(process.env.PORT || 3001, () => console.log('API on 3001'));
}
