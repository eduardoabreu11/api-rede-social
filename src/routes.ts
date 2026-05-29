import { Router } from "express";

import token from "./token";

import { prisma } from "./lib/prisma";

import { UserController } from "./controllers/UserController";
import { PostController } from "./controllers/PostController";
import { CommentController } from "./controllers/CommentController";

const routes = Router();

const userController = new UserController();
const postController = new PostController();
const commentController = new CommentController();

// =========================
// ROTAS DE SALAS
// =========================

routes.get("/rooms", async (request, response) => {
  const rooms = await prisma.room.findMany();

  return response.json(rooms);
});

// =========================
// ROTAS DE USUÁRIO / AUTH
// =========================

routes.post(
  "/register",
  userController.register.bind(userController)
);

routes.post(
  "/login",
  userController.login.bind(userController)
);

routes.get(
  "/profile",
  token.validateJwt,
  userController.profile.bind(userController)
);

routes.get(
  "/profile",
  token.validateJwt,
  userController.profile.bind(userController)
);

routes.put(
  "/profile",
  token.validateJwt,
  userController.updateProfile.bind(userController)
);

routes.put(
  "/profile/password",
  token.validateJwt,
  userController.updatePassword.bind(userController)
);

// =========================
// ROTAS DE POSTS
// =========================

// Criar post
routes.post(
  "/posts",
  token.validateJwt,
  postController.create.bind(postController)
);

// Listar posts de uma sala
routes.get(
  "/rooms/:slug/posts",
  token.validateJwt,
  postController.listByRoom.bind(postController)
);

// Editar post
routes.put(
  "/posts/:postId",
  token.validateJwt,
  postController.update.bind(postController)
);

// Excluir post
routes.delete(
  "/posts/:postId",
  token.validateJwt,
  postController.delete.bind(postController)
);

// Curtir ou descurtir post
routes.post(
  "/posts/:postId/like",
  token.validateJwt,
  postController.toggleLike.bind(postController)
);

// =========================
// ROTAS DE COMENTÁRIOS
// =========================

// Criar comentário em um post
routes.post(
  "/posts/:postId/comments",
  token.validateJwt,
  commentController.create.bind(commentController)
);

// Listar comentários de um post
routes.get(
  "/posts/:postId/comments",
  token.validateJwt,
  commentController.listByPost.bind(commentController)
);

// Editar comentário
routes.put(
  "/comments/:commentId",
  token.validateJwt,
  commentController.update.bind(commentController)
);

// Excluir comentário
routes.delete(
  "/comments/:commentId",
  token.validateJwt,
  commentController.delete.bind(commentController)
);



// Buscar sala pelo slug
routes.get("/rooms/:slug", async (request, response) => {
  const { slug } = request.params;

  const room = await prisma.room.findUnique({
    where: {
      slug,
    },
  });

  if (!room) {
    return response.status(404).json({
      error: "Sala não encontrada.",
    });
  }

  return response.json(room);
});



// =========================
// ROTA TEMPORÁRIA PARA CRIAR SALAS
// REMOVER DEPOIS DE USAR
// =========================

routes.post("/seed-rooms", async (request, response) => {
  const rooms = await prisma.room.createMany({
    data: [
      {
        name: "Engenharia de Software",
        slug: "engenharia-software",
        description:
          "Dúvidas, projetos, programação e assuntos do curso.",
      },
      {
        name: "Avisos Gerais",
        slug: "avisos-gerais",
        description:
          "Comunicados importantes para todos os alunos.",
      },
      {
        name: "Materiais de Estudo",
        slug: "materiais-de-estudo",
        description:
          "Resumos, PDFs, links úteis e conteúdos compartilhados.",
      },
    ],
    skipDuplicates: true,
  });

  return response.json({
    message: "Salas criadas com sucesso.",
    rooms,
  });
});

export { routes };