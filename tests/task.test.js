const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Task = require('../Models/task');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.disconnect(); // Ensure we are not connected to the real DB
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    await Task.deleteMany({});
});

describe('Task API', () => {
    test('Should create a new task', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .send({
                title: 'Test Task',
                description: 'Test Description'
            });
        
        expect(res.statusCode).toEqual(201);
        expect(res.body.title).toEqual('Test Task');
    });

    test('Should not create task with empty title', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .send({
                title: '',
                description: 'Test Description'
            });
        
        expect(res.statusCode).toEqual(400);
        expect(res.body.message).toContain('title');
    });

    test('Should get all tasks', async () => {
        await Task.create({ title: 'Task 1' });
        await Task.create({ title: 'Task 2' });

        const res = await request(app).get('/api/tasks');
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toEqual(2);
    });

    test('Should mark task as completed', async () => {
        const task = await Task.create({ title: 'Incomplete Task' });
        
        const res = await request(app).patch(`/api/tasks/${task._id}/complete`);
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.task.completed).toEqual(true);
    });

    test('Should not complete an already completed task', async () => {
        const task = await Task.create({ title: 'Completed Task', completed: true });
        
        const res = await request(app).patch(`/api/tasks/${task._id}/complete`);
        
        expect(res.statusCode).toEqual(400);
        expect(res.body.message).toContain('already completed');
    });
});
