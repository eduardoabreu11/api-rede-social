import { prisma } from "../lib/prisma";

interface CreatePostDTO {
  content: string;
  roomId: string;
  userId: string;
}

interface UpdatePostDTO {
  postId: string;
  content: string;
}

export class PostRepository {
  // =========================
  // CRIAR POST
  // =========================
  async create({ content, roomId, userId }: CreatePostDTO) {
    return prisma.post.create({
      data: {
        content,
        roomId,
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
        room: true,
      },
    });
  }

  // =========================
  // BUSCAR POST PELO ID
  // =========================
  async findById(postId: string) {
    return prisma.post.findUnique({
      where: {
        id: postId,
      },
    });
  }

 // =========================
// LISTAR POSTS POR SLUG DA SALA
// COM PAGINAÇÃO
// =========================
async findByRoomSlug(
  slug: string,
  page: number,
  limit: number,
  userId: string
) {

  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([

    prisma.post.findMany({
      where: {
        room: {
          slug,
        },
      },

      skip,
      take: limit,

      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },

        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },

        likes: {
          where: {
            userId,
          },

          select: {
            id: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.post.count({
      where: {
        room: {
          slug,
        },
      },
    }),
  ]);

  const formattedPosts = posts.map((post) => {
    return {
      id: post.id,
      content: post.content,
      userId: post.userId,
      roomId: post.roomId,
      createdAt: post.createdAt,

      user: post.user,

      likesCount: post._count.likes,
      commentsCount: post._count.comments,

      likedByMe: post.likes.length > 0,
    };
  });

  return {
    posts: formattedPosts,

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}


async updateProfile(userId: string, name: string, email: string) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      name,
      email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      createdAt: true,
    },
  });
}

async updatePassword(userId: string, password: string) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      password,
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      createdAt: true,
    },
  });
}

  // =========================
  // EDITAR POST
  // =========================
  async update({ postId, content }: UpdatePostDTO) {
    return prisma.post.update({
      where: {
        id: postId,
      },
      data: {
        content,
      },
    });
  }

  // =========================
  // EXCLUIR POST
  // =========================
  async delete(postId: string) {
    return prisma.post.delete({
      where: {
        id: postId,
      },
    });
  }

  // =========================
  // VERIFICAR SE O USUÁRIO JÁ CURTIU
  // =========================
  async findLike(userId: string, postId: string) {
    return prisma.like.findFirst({
      where: {
        userId,
        postId,
      },
    });
  }

  // =========================
  // CURTIR POST
  // =========================
  async like(userId: string, postId: string) {
    return prisma.like.create({
      data: {
        userId,
        postId,
      },
    });
  }

  // =========================
  // DESCURTIR POST
  // =========================
  async unlike(likeId: string) {
    return prisma.like.delete({
      where: {
        id: likeId,
      },
    });
  }
}