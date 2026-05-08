# Proyecto CQRS Video

## Requisitos

- Node.js
- Docker (para MongoDB)

## Instalación

```bash
npm install
```

## Cargar datos de prueba (SQLite)

```bash
npx ts-node src/seed.ts
```

## Ejecutar el servidor

```bash
npx ts-node src/index.ts
```

## Probar con curl (con el servidor en ejecución)

```bash
# Crear una tarea
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Tarea de prueba","priority":"high","userId":"user-0001","category":"work"}'

# Obtener reporte de analítica
curl http://localhost:3001/analytics/full-report
```

## MongoDB (Docker)

### Si no tienes el contenedor creado:

```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v mongodb_data:/data/db \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:latest
```

### Si ya tienes el contenedor creado, solo levántalo:

```bash
docker start mongodb
```

### Para detener y eliminar:

```bash
docker stop mongodb && docker rm mongodb
```