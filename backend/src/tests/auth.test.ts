import request from 'supertest';
import express from 'express';
import { router as authRouter } from '../modules/auth/auth.routes';

const app = express();
app.use(express.json());
app.use('/auth', authRouter);

describe('auth', () => {
  it('validates missing fields', async () => {
    const res = await request(app).post('/auth/register').send({ email: 'bad' });
    expect(res.status).toBe(400);
  });
});


