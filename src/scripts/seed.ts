import { SqlClient } from '../infrastructure/sqlClient';

const sqlClient = new SqlClient('./seed.db');
const db = sqlClient.getDb();

const USERS = 1000;
const TASKS_PER_USER = 200;
const CATEGORIES = ['work', 'personal', 'shopping', 'health', 'learning', 'finance', 'legal', 'operations', 'support', 'planning'];
const TAGS = ['urgent', 'important', 'review', 'blocked', 'done', 'pending', 'archived', 'draft'];
const ACTIONS = ['created', 'updated', 'commented', 'assigned', 'completed', 'reopened', 'deleted', 'restored'];
const PRIORITIES = ['low', 'medium', 'high'];
const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Support', 'Product', 'Design', 'QA', 'DevOps'];
const ROLES = ['junior', 'mid', 'senior', 'lead', 'manager', 'director'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomItems<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function randomDate(daysAgo: number): number {
  return Date.now() - Math.floor(Math.random() * daysAgo * 24 * 60 * 60 * 1000);
}

const DESC_TEMPLATES = [
  'Requiere atención inmediata con revisión de documentos.',
  'Necesita coordinación con múltiples stakeholders.',
  'Análisis detallado con documentación de hallazgos.',
  'Implementación de mejoras con prioridad por impacto.',
  'Tarea recurrente antes del próximo sprint planning.',
  'Optimización de procesos con métricas y KPIs.',
  'Resolución de incidentes con escalamiento en 48h.',
  'Creación de documentación técnica con diagramas.',
  'Auditoría y revisión de calidad con checklist.',
  'Migración de datos del sistema legacy. Backup obligatorio.'
];

const COMMENT_CONTENTS = [
  'Revisado y aprobado.', 'Necesita más información.', 'Bloqueado por dependencia externa.',
  'Completado exitosamente.', 'Reabriendo por regresión.', 'Asignado al equipo correcto.',
  'Prioridad aumentada a HIGH.', 'Documento adjunto con specs.', 'Reunión programada para el lunes.',
  'Testing completado. 0 bugs.', 'Bug crítico identificado.', 'Solicitud de cambio aprobada.',
  'Migración completada.', 'Degradación de rendimiento detectada. Investigando causa raíz.', 'Hotfix desplegado en producción.'
];

const FILENAMES = [
  'document.pdf', 'image.png', 'report.xlsx', 'data.json', 'archive.zip',
  'photo.jpg', 'notes.txt', 'spreadsheet.xls', 'presentation.ppt', 'document.doc',
  'schema.sql', 'config.yaml', 'logs.txt', 'backup.tar.gz', 'metrics.csv'
];

function step1CreateTables(callback: () => void): void {
  console.log('=== CREANDO TABLAS ===');
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT, email TEXT, department TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, title TEXT, description TEXT, completed INTEGER DEFAULT 0, priority TEXT, userId TEXT, category TEXT, tags TEXT, assignedTo TEXT, createdAt INTEGER, updatedAt INTEGER)`);
    db.run(`CREATE TABLE IF NOT EXISTS task_relations (task_id TEXT, related_task_id TEXT, PRIMARY KEY (task_id, related_task_id))`);
    db.run(`CREATE TABLE IF NOT EXISTS comments (id TEXT PRIMARY KEY, taskId TEXT, userId TEXT, content TEXT, createdAt INTEGER)`);
    db.run(`CREATE TABLE IF NOT EXISTS attachments (id TEXT PRIMARY KEY, taskId TEXT, filename TEXT, size INTEGER, createdAt INTEGER)`);
    db.run(`CREATE TABLE IF NOT EXISTS activity_log (id TEXT PRIMARY KEY, taskId TEXT, userId TEXT, action TEXT, createdAt INTEGER)`);

    db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_userId ON tasks(userId)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_assignedTo ON tasks(assignedTo)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_createdAt ON tasks(createdAt)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_comments_taskId ON comments(taskId)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_attachments_taskId ON attachments(taskId)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_activity_taskId ON activity_log(taskId)`);
    db.run(`SELECT 1`, [], callback);
  });
}

function step2InsertUsers(users: { id: string }[], callback: () => void): void {
  console.log('=== INSERTANDO USUARIOS ===');
  db.run(`BEGIN TRANSACTION`);
  const stmt = db.prepare(`INSERT INTO users (id, name, email, department) VALUES (?, ?, ?, ?)`);
  for (let i = 1; i <= USERS; i++) {
    const uid = `user-${i.toString().padStart(4, '0')}`;
    users.push({ id: uid });
    stmt.run(uid, `Usuario ${i} - ${randomItem(ROLES).toUpperCase()}`, `user${i}@example.com`, randomItem(DEPARTMENTS));
  }
  stmt.finalize(() => {
    db.run(`COMMIT`, () => {
      console.log(`${USERS} usuarios creados`);
      callback();
    });
  });
}

function step3InsertTasks(users: { id: string }[], callback: (ids: string[]) => void): void {
  console.log('\n=== INSERTANDO TAREAS ===');
  const allTaskIds: string[] = [];
  const now = Date.now();

  db.run(`BEGIN TRANSACTION`);
  const stmt = db.prepare(
    `INSERT INTO tasks (id, title, description, completed, priority, userId, category, tags, assignedTo, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (let u = 1; u <= USERS; u++) {
    const userId = `user-${u.toString().padStart(4, '0')}`;
    for (let t = 1; t <= TASKS_PER_USER; t++) {
      const taskId = `task-${u.toString().padStart(4, '0')}-${t.toString().padStart(4, '0')}`;
      const category = randomItem(CATEGORIES);
      const tags = randomItems(TAGS, Math.floor(Math.random() * 5) + 1);
      const assignedTo = Math.random() > 0.4 ? randomItem(users).id : null;
      const priority = randomItem(PRIORITIES);
      const completed = Math.random() > 0.6 ? 1 : 0;
      const createdAt = randomDate(365);
      const updatedAt = createdAt + Math.floor(Math.random() * (now - createdAt));
      const title = `[${category.toUpperCase()}] T${t} U${u} ${priority} ${completed ? 'D' : 'P'}`;
      const desc = DESC_TEMPLATES[t % DESC_TEMPLATES.length];

      stmt.run(taskId, title, desc, completed, priority, userId, category, JSON.stringify(tags), assignedTo, createdAt, updatedAt);
      allTaskIds.push(taskId);
    }
    if (u % 200 === 0) console.log(`  Usuario ${u}/${USERS}...`);
  }

  stmt.finalize(() => {
    db.run(`COMMIT`, () => {
      console.log(`Total de tareas: ${allTaskIds.length}`);
      callback(allTaskIds);
    });
  });
}

function step4InsertRelations(allTaskIds: string[], callback: () => void): void {
  console.log('\n=== INSERTANDO RELACIONES DE TAREAS ===');
  const totalBatches = 25000;
  const totalTasks = allTaskIds.length;

  db.run(`BEGIN TRANSACTION`);
  const stmt = db.prepare(`INSERT OR IGNORE INTO task_relations (task_id, related_task_id) VALUES (?, ?)`);

  for (let i = 0; i < totalBatches; i++) {
    const taskIdx = Math.floor(Math.random() * totalTasks);
    const taskId = allTaskIds[taskIdx];
    const count = Math.floor(Math.random() * 8) + 1;
    for (let r = 0; r < count; r++) {
      let relatedIdx;
      do { relatedIdx = Math.floor(Math.random() * totalTasks); } while (relatedIdx === taskIdx);
      stmt.run(taskId, allTaskIds[relatedIdx]);
    }
    if ((i + 1) % 5000 === 0) console.log(`  Relaciones ${i + 1}...`);
  }

  stmt.finalize(() => {
    db.run(`COMMIT`, () => {
      console.log('Relaciones completadas');
      callback();
    });
  });
}

function step5InsertComments(users: { id: string }[], allTaskIds: string[], callback: () => void): void {
  console.log('\n=== INSERTANDO COMENTARIOS ===');
  const count = 50000;

  db.run(`BEGIN TRANSACTION`);
  const stmt = db.prepare(`INSERT INTO comments (id, taskId, userId, content, createdAt) VALUES (?, ?, ?, ?, ?)`);

  for (let i = 0; i < count; i++) {
    stmt.run(
      `comment-${i.toString().padStart(7, '0')}`,
      randomItem(allTaskIds),
      randomItem(users).id,
      randomItem(COMMENT_CONTENTS),
      randomDate(365)
    );
    if ((i + 1) % 10000 === 0) console.log(`  Comentarios ${i + 1}...`);
  }

  stmt.finalize(() => {
    db.run(`COMMIT`, () => {
      console.log('Comentarios completados');
      callback();
    });
  });
}

function step6InsertAttachments(allTaskIds: string[], callback: () => void): void {
  console.log('\n=== INSERTANDO ADJUNTOS ===');
  const count = 40000;

  db.run(`BEGIN TRANSACTION`);
  const stmt = db.prepare(`INSERT INTO attachments (id, taskId, filename, size, createdAt) VALUES (?, ?, ?, ?, ?)`);

  for (let i = 0; i < count; i++) {
    stmt.run(
      `attachment-${i.toString().padStart(7, '0')}`,
      randomItem(allTaskIds),
      randomItem(FILENAMES),
      Math.floor(Math.random() * 10000000) + 500,
      randomDate(365)
    );
    if ((i + 1) % 10000 === 0) console.log(`  Adjuntos ${i + 1}...`);
  }

  stmt.finalize(() => {
    db.run(`COMMIT`, () => {
      console.log('Adjuntos completados');
      callback();
    });
  });
}

function step7InsertActivity(users: { id: string }[], allTaskIds: string[], callback: () => void): void {
  console.log('\n=== INSERTANDO REGISTRO DE ACTIVIDAD ===');
  const count = 80000;

  db.run(`BEGIN TRANSACTION`);
  const stmt = db.prepare(`INSERT INTO activity_log (id, taskId, userId, action, createdAt) VALUES (?, ?, ?, ?, ?)`);

  for (let i = 0; i < count; i++) {
    stmt.run(
      `activity-${i.toString().padStart(7, '0')}`,
      randomItem(allTaskIds),
      randomItem(users).id,
      randomItem(ACTIONS),
      randomDate(365)
    );
    if ((i + 1) % 20000 === 0) console.log(`  Actividad ${i + 1}...`);
  }

  stmt.finalize(() => {
    db.run(`COMMIT`, () => {
      console.log('Actividad completada');
      callback();
    });
  });
}

function step8Verify(callback: () => void): void {
  console.log('\n=== VERIFICANDO ===');
  db.get(`SELECT COUNT(*) as c FROM users`, (err, row: any) => { console.log(`  usuarios: ${row?.c}`); });
  db.get(`SELECT COUNT(*) as c FROM tasks`, (err, row: any) => { console.log(`  tareas: ${row?.c}`); });
  db.get(`SELECT COUNT(*) as c FROM comments`, (err, row: any) => { console.log(`  comentarios: ${row?.c}`); });
  db.get(`SELECT COUNT(*) as c FROM attachments`, (err, row: any) => { console.log(`  adjuntos: ${row?.c}`); });
  db.get(`SELECT COUNT(*) as c FROM activity_log`, (err, row: any) => { console.log(`  actividad: ${row?.c}`); });
  db.get(`SELECT COUNT(*) as c FROM task_relations`, (err, row: any) => {
    console.log(`  relaciones: ${row?.c}`);
    console.log('\n=== SEED COMPLETADO ===');
    callback();
  });
}

db.run(`PRAGMA journal_mode = WAL`, () => {
  const users: { id: string }[] = [];
  let allTaskIds: string[] = [];

  step1CreateTables(() => {
    step2InsertUsers(users, () => {
      step3InsertTasks(users, (ids: string[]) => {
        allTaskIds = ids;
        step4InsertRelations(allTaskIds, () => {
          step5InsertComments(users, allTaskIds, () => {
            step6InsertAttachments(allTaskIds, () => {
              step7InsertActivity(users, allTaskIds, () => {
                step8Verify(() => {
                  sqlClient.close();
                  process.exit(0);
                });
              });
            });
          });
        });
      });
    });
  });
});
