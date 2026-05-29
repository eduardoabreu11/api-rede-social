import { Request, Response } from "express";
import { PostService } from "../services/PostService";

export class PostController {
  private postService: PostService;

  constructor() {
    this.postService = new PostService();
  }

  // =========================
  // CRIAR POST
  // POST /posts
  // =========================
  async create(request: Request, response: Response) {
    try {
      const { content, roomId } = request.body;

      const userId = request.id_usuario;

      const post = await this.postService.create({
        content,
        roomId,
        userId,
      });

      return response.status(201).json(post);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }

  // =========================
// LISTAR POSTS DA SALA
// COM PAGINAÇÃO
// GET /rooms/:slug/posts?page=1&limit=10
// =========================
async listByRoom(
  request: Request<{ slug: string }>,
  response: Response
) {

  try {

    const { slug } = request.params;

    const page = Number(request.query.page) || 1;
    const limit = Number(request.query.limit) || 10;

    const userId = request.id_usuario;

    const posts = await this.postService.listByRoomSlug(
      slug,
      page,
      limit,
      userId
    );

    return response.json(posts);

  } catch (error: any) {

    return response.status(400).json({
      error: error.message,
    });
  }
}

  // =========================
  // EDITAR POST
  // PUT /posts/:postId
  // =========================
  async update(request: Request<{ postId: string }>, response: Response) {
    try {
      const { postId } = request.params;
      const { content } = request.body;

      const userId = request.id_usuario;

      const post = await this.postService.update({
        postId,
        content,
        userId,
      });

      return response.json(post);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }

  // =========================
  // EXCLUIR POST
  // DELETE /posts/:postId
  // =========================
  async delete(request: Request<{ postId: string }>, response: Response) {
    try {
      const { postId } = request.params;

      const userId = request.id_usuario;

      const result = await this.postService.delete(postId, userId);

      return response.json(result);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }

  // =========================
  // CURTIR / DESCURTIR POST
  // POST /posts/:postId/like
  // =========================
  async toggleLike(request: Request<{ postId: string }>, response: Response) {
    try {
      const { postId } = request.params;

      const userId = request.id_usuario;

      const result = await this.postService.toggleLike(postId, userId);

      return response.json(result);
    } catch (error: any) {
      return response.status(400).json({
        error: error.message,
      });
    }
  }
}
