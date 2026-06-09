import request from 'supertest';

import { app } from '../../src/app';

export function testApp() {
  return request(app);
}
