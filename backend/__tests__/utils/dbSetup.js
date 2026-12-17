import { createHash, randomBytes } from 'node:crypto';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;
const token = randomBytes(32).toString('hex');

export function authenticatedAgent(app) {
  const agent = request.agent(app);
  agent.jar.setCookie('lingome_session=' + token, '127.0.0.1', '/');
  return agent;
}

export const connectTestDB = async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
  await mongoose.connection.db.collection('authSessions').insertOne({
    _id: createHash('sha256').update(token).digest('hex'),
    username: 'test-user',
    expiresAt: new Date('2100-01-01'),
  });
};

export const closeTestDB = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
};

export const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany();
  }
};
