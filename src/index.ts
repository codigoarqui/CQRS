import express from 'express';
import { SqlClient } from './infrastructure/sqlClient';
import { AnalyticsService } from './services/analyticsService';
import { CreateTaskCommand } from './commands/createTaskCommand';
import { GetTaskReportQuery } from './queries/getTaskReportQuery';

const app = express();
app.use(express.json());

const sqlClient = new SqlClient('./seed.db');
const analyticsService = new AnalyticsService(sqlClient);
const taskService = new CreateTaskCommand(sqlClient);
const getTaskReportQuery = new GetTaskReportQuery()

console.log('Datos de seed cargados');
console.log('Servidor listo');

app.get('/analytics/full-report', async (req, res) => {
  const start = Date.now();
  const result = await getTaskReportQuery.execute()
  const time = Date.now() - start;
  console.log(`GET /analytics/full-report - ${time}ms`);
  res.json({ ...result, time });
});

app.post('/tasks', async (req, res) => {
  const start = Date.now();
  const { title, description, priority, userId, category } = req.body;
  const errors: string[] = [];

  if (!title || typeof title !== 'string') {
    errors.push('el título es obligatorio y debe ser texto');
  } else if (title.length < 3) {
    errors.push('el título debe tener al menos 3 caracteres');
  } else if (title.length > 200) {
    errors.push('el título no puede superar los 200 caracteres');
  }

  if (description && typeof description !== 'string') {
    errors.push('la descripción debe ser texto');
  } else if (description && description.length > 2000) {
    errors.push('la descripción no puede superar los 2000 caracteres');
  }

  const validPriorities = ['low', 'medium', 'high'];
  if (!priority) {
    errors.push('la prioridad es obligatoria');
  } else if (!validPriorities.includes(priority)) {
    errors.push(`la prioridad debe ser: ${validPriorities.join(', ')}`);
  }

  if (!userId || typeof userId !== 'string') {
    errors.push('el userId es obligatorio y debe ser texto');
  }

  if (category && typeof category !== 'string') {
    errors.push('la categoría debe ser texto');
  } else if (category && category.length > 50) {
    errors.push('la categoría no puede superar los 50 caracteres');
  }

  if (errors.length > 0) {
    const time = Date.now() - start;
    console.log(`POST /tasks - RECHAZADA - ${errors.length} errores - ${time}ms`);
    return res.status(400).json({ errors, time });
  }

  const task = await taskService.createTask({
    title,
    description: description || '',
    priority,
    userId,
    category: category || 'general'
  });

  const time = Date.now() - start;
  console.log(`POST /tasks - creada ${task.id} - ${time}ms`);
  res.json({ task, time });
});

app.listen(3001, () => console.log('Servidor en puerto 3001'));
