import { prisma } from "../lib/prisma";

interface CreateCommentDTO {
  content: string;
  postId: string;
  userId: string;
}

interface UpdateCommentDTO {
  commentId: string;
  content: string;
}

export class CommentRepository {
  // =========================
  // CRIAR COMENTÁRIO
  // =========================
  async create({ content, postId, userId }: CreateCommentDTO) {
    return prisma.comment.create({
      data: {
        content,
        postId,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        post: true,
      },
    });
  }

  // =========================
  // BUSCAR COMENTÁRIO PELO ID
  // =========================
  async findById(commentId: string) {
    return prisma.comment.findUnique({
      where: {
        id: commentId,
      },
    });
  }

  // =========================
  // LISTAR COMENTÁRIOS DE UM POST
  // =========================
  async findByPostId(postId: string) {
    return prisma.comment.findMany({
      where: {
        postId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  // =========================
  // EDITAR COMENTÁRIO
  // =========================
  async update({ commentId, content }: UpdateCommentDTO) {
    return prisma.comment.update({
      where: {
        id: commentId,
      },
      data: {
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // =========================
  // EXCLUIR COMENTÁRIO
  // =========================
  async delete(commentId: string) {
    return prisma.comment.delete({
      where: {
        id: commentId,
      },
    });
  }
}