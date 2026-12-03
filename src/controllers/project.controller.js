import * as projectService from '../services/project.service.js';

export async function list(req, res) {
  res.status(200).json(await projectService.listProjects());
}

export async function getById(req, res) {
  res.status(200).json(await projectService.getProjectById(req.validated.params.id));
}

export async function create(req, res) {
  const project = await projectService.createProject(req.validated.body, req.user.id);
  res.status(201).json(project);
}

export async function update(req, res) {
  const project = await projectService.updateProject(req.validated.params.id, req.validated.body);
  res.status(200).json(project);
}

export async function remove(req, res) {
  await projectService.deleteProject(req.validated.params.id);
  res.status(204).end();
}
