import { Request, Response } from "express";
import { CommentService } from "../services/CommentService";

export class CommentController {
  private commentService: CommentService;

  constructor() {
    this.commentService = new CommentService();
  }

  // =========================
  // CRIAR COMENTÁRIO
  // POST /posts/:postId/comments
  // =========================
  async create(request: Request<{ postId: string }>, response: Response) {
    try {
      const { postId } = request.params;
      const { content } = request.body;

      const userId = request.id_usuario;

      const result = await this.commentService.create({
        content,
        postId,
        userId,
      });

      return response.status(201).json(result);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }

  // =========================
  // LISTAR COMENTÁRIOS DO POST
  // GET /posts/:postId/comments
  // =========================
  async listByPost(request: Request<{ postId: string }>, response: Response) {
    try {
      const { postId } = request.params;

      const comments = await this.commentService.listByPost(postId);

      return response.json(comments);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }

  // =========================
  // EDITAR COMENTÁRIO
  // PUT /comments/:commentId
  // =========================
  async update(request: Request<{ commentId: string }>, response: Response) {
    try {
      const { commentId } = request.params;
      const { content } = request.body;

      const userId = request.id_usuario;

      const result = await this.commentService.update({
        commentId,
        content,
        userId,
      });

      return response.json(result);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }

  // =========================
  // EXCLUIR COMENTÁRIO
  // DELETE /comments/:commentId
  // =========================
  async delete(request: Request<{ commentId: string }>, response: Response) {
    try {
      const { commentId } = request.params;

      const userId = request.id_usuario;

      const result = await this.commentService.delete(commentId, userId);

      return response.json(result);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }
}