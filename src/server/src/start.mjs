import express from 'express';
import multer from 'multer';
import { login } from './auth.mjs';
import { routes } from './applications.mjs';
import { outcomes } from './outcomes.mjs';
import { interviews } from './interviews.mjs';
import { campaigns } from './campaigns.mjs';
import { schedule } from './schedule.mjs';
import { demoClock } from './demo-clock.mjs';
import { port } from './config.mjs';
import { ApiError } from '../../mock/http.mjs';

const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'1mb'}));
app.post('/api/auth/login',login);
app.use('/api/demo', demoClock);
app.use('/api/campaigns',campaigns);
app.use('/api/campaigns',schedule);
app.use('/api',outcomes);
app.use('/api',routes);
app.use('/api/interviews',interviews);
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) error = new ApiError(400,'VALIDATION','Invalid upload.',{cv:'Check file size and fields.'});
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') error = new ApiError(400,'BAD_JSON','Invalid JSON.');
  if (!(error instanceof ApiError)) {
    console.error(error.message);
    error = new ApiError(500,'SERVER_ERROR','Server error.');
  }
  res.status(error.status).json({error:{code:error.code,message:error.message,fields:error.fields}});
});
app.use((_request, response) => response.status(404).json({
  error: { code: 'NOT_FOUND', message: 'Endpoint not found.', fields: {} }
}));
const server = app.listen(port, () => {
  console.log('ClubFlow listening on ' + server.address().port);
});
