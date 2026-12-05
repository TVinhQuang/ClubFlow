import express from 'express';

const app = express();
app.use((_request, response) => response.status(404).json({
  error: { code: 'NOT_FOUND', message: 'Endpoint not found.', fields: {} }
}));
const server = app.listen(Number(process.env.PORT ?? 3001), () => {
  console.log('ClubFlow listening on ' + server.address().port);
});
