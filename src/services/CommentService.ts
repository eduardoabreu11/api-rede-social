import { prisma } from "../lib/prisma";
import { CommentRepository } from "../repositories/CommentRepository";

interface CreateCommentRequest {
  content: string;
  postId: string;
  userId: string;
}

interface UpdateCommentRequest {
  commentId: string;
  content: string;
  userId: string;
}

export class CommentService {
  private commentRepository: CommentRepository;

  constructor() {
    this.commentRepository = new CommentRepository();
  }

  // =========================
  // CRIAR COMENTÁRIO
  // =========================
  async create({ content, postId, userId }: CreateCommentRequest) {
    if (!content || !content.trim()) {
      throw new Error("O conteúdo do comentário é obrigatório.");
    }

    const postExists = await prisma.post.findUnique({
      where: {
        id: postId,
      },
    });

    if (!postExists) {
      throw new Error("Post não encontrado.");
    }

    const comment = await this.commentRepository.create({
      content,
      postId,
      userId,
    });

    return {
      message: "Comentário criado com sucesso.",
      comment,
    };
  }

  // =========================
  // LISTAR COMENTÁRIOS DE UM POST
  // =========================
  async listByPost(postId: string) {
    const postExists = await prisma.post.findUnique({
      where: {
        id: postId,
      },
    });

    if (!postExists) {
      throw new Error("Post não encontrado.");
    }

    return this.commentRepository.findByPostId(postId);
  }

  // =========================
  // EDITAR COMENTÁRIO
  // =========================
  async update({ commentId, content, userId }: UpdateCommentRequest) {
    if (!content || !content.trim()) {
      throw new Error("O conteúdo do comentário é obrigatório.");
    }

    const comment = await this.commentRepository.findById(commentId);

    if (!comment) {
      throw new Error("Comentário não encontrado.");
    }

    if (comment.userId !== userId) {
      throw new Error("Você não tem permissão para editar este comentário.");
    }

    const updatedComment = await this.commentRepository.update({
      commentId,
      content,
    });

    return {
      message: "Comentário editado com sucesso.",
      comment: updatedComment,
    };
  }

  // =========================
  // EXCLUIR COMENTÁRIO
  // =========================
  async delete(commentId: string, userId: string) {
    const comment = await this.commentRepository.findById(commentId);

    if (!comment) {
      throw new Error("Comentário não encontrado.");
    }

    if (comment.userId !== userId) {
      throw new Error("Você não tem permissão para excluir este comentário.");
    }

    await this.commentRepository.delete(commentId);

    return {
      message: "Comentário excluído com sucesso.",
    };
  }
}