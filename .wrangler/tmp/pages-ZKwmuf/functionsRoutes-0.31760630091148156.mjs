import { onRequest as __berita__slug__js_onRequest } from "/home/claude/perpaksinas-repo/functions/berita/[slug].js"
import { onRequest as __forum_detail__slug__js_onRequest } from "/home/claude/perpaksinas-repo/functions/forum-detail/[slug].js"

export const routes = [
    {
      routePath: "/berita/:slug",
      mountPath: "/berita",
      method: "",
      middlewares: [],
      modules: [__berita__slug__js_onRequest],
    },
  {
      routePath: "/forum-detail/:slug",
      mountPath: "/forum-detail",
      method: "",
      middlewares: [],
      modules: [__forum_detail__slug__js_onRequest],
    },
  ]