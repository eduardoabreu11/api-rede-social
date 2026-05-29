import { PostRepository } from "../repositories/PostRepository";

interface CreatePostRequest {
  content: string;
  roomId: string;
  userId: string;
}

interface UpdatePostRequest {
  postId: string;
  content: string;
  userId: string;
}

export class PostService {
  private postRepository: PostRepository;

  constructor() {
    this.postRepository = new PostRepository();
  }

  // =========================
  // CRIAR POST
  // =========================
  async create({ content, roomId, userId }: CreatePostRequest) {
    if (!content || !content.trim()) {
      throw new Error("O conteúdo do post é obrigatório.");
    }

    if (!roomId) {
      throw new Error("A sala é obrigatória.");
    }

    const post = await this.postRepository.create({
      content,
      roomId,
      userId,
    });

    return post;
  }

 // =========================
// LISTAR POSTS DE UMA SALA
// COM PAGINAÇÃO
// =========================
async listByRoomSlug(
  slug: string,
  page: number,
  limit: number,
  userId: string
) {

  if (!slug) {
    throw new Error("Slug da sala é obrigatório.");
  }

  return this.postRepository.findByRoomSlug(
    slug,
    page,
    limit,
    userId
  );
}
  // =========================
  // EDITAR POST
  // =========================
  async update({ postId, content, userId }: UpdatePostRequest) {
    if (!content || !content.trim()) {
      throw new Error("O conteúdo do post é obrigatório.");
    }

    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new Error("Post não encontrado.");
    }

    if (post.userId !== userId) {
      throw new Error("Você não tem permissão para editar este post.");
    }

    return this.postRepository.update({
      postId,
      content,
    });
  }

  // =========================
  // EXCLUIR POST
  // =========================
  async delete(postId: string, userId: string) {
    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new Error("Post não encontrado.");
    }

    if (post.userId !== userId) {
      throw new Error("Você não tem permissão para excluir este post.");
    }

    await this.postRepository.delete(postId);

    return {
      message: "Post excluído com sucesso.",
    };
  }

  // =========================
  // CURTIR / DESCURTIR POST
  // =========================
  async toggleLike(postId: string, userId: string) {
    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new Error("Post não encontrado.");
    }

    const alreadyLiked = await this.postRepository.findLike(userId, postId);

    if (alreadyLiked) {
      await this.postRepository.unlike(alreadyLiked.id);

      return {
        liked: false,
        message: "Curtida removida.",
      };
    }

    await this.postRepository.like(userId, postId);

    return {
      liked: true,
      message: "Post curtido.",
    };
  }
}
