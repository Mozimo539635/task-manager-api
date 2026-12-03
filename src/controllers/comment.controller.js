import * as commentService from '../services/comment.service.js';

export async function listByTask(req, res) {
  res.status(200).json(await commentService.listComments(req.validated.params.id));
}

export async function create(req, res) {
  const comment = await commentService.createComment(req.validated.params.id, req.validated.body, req.user);
  res.status(201).json(comment);
}

export async function remove(req, res) {
  await commentService.deleteComment(req.validated.params.id, req.user);
  res.status(204).end();
}
