import * as taskService from '../services/task.service.js';

export async function list(req, res) {
  res.status(200).json(await taskService.listTasks(req.validated.query));
}

export async function getById(req, res) {
  res.status(200).json(await taskService.getTaskById(req.validated.params.id));
}

export async function create(req, res) {
  const task = await taskService.createTask(req.validated.body, req.user);
  res.status(201).json(task);
}

export async function update(req, res) {
  const task = await taskService.updateTask(req.validated.params.id, req.validated.body, req.user);
  res.status(200).json(task);
}

export async function remove(req, res) {
  await taskService.deleteTask(req.validated.params.id, req.user);
  res.status(204).end();
}
