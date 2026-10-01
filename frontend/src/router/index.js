import { createRouter, createWebHistory } from "vue-router";

import MainLayout from "@/layouts/MainLayout.vue";
import HomePage from "@/pages/HomePage.vue";
import MediaList from "@/pages/MediaListPage.vue";
import MediaDetailsPage from "@/pages/MediaDetailsPage.vue";
import AuthorizationLoginPage from "@/pages/AuthorizationLoginPage.vue";
import AuthorizationRegistrationPage from "@/pages/AuthorizationRegistrationPage.vue";
import AuthorizationProfilePage from "@/pages/AuthorizationProfilePage.vue";

const routes = [
  {
    path: "/",
    component: MainLayout,
    children: [
      { path: "", component: HomePage },
      {
        path: "/discover-films",
        component: MediaList,
        props: { mode: "discover" },
      },
      {
        path: "/my-list",
        component: MediaList,
        props: { mode: "mylist" },
        meta: { requiresAuth: true }
      },
      { path: "media-details/:id", component: MediaDetailsPage },
      { path: "authorization/login", component: AuthorizationLoginPage },
      {
        path: "authorization/registration",
        component: AuthorizationRegistrationPage,
      },
      {
        path: "authorization/profile/:id",
        component: AuthorizationProfilePage,
        meta: { requiresAuth: true }
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth && !token) {
    next('/authorization/login')
  } else if ((to.path === '/authorization/login' || to.path === '/authorization/registration') && token) {
    const userId = localStorage.getItem('id')
    next(`/authorization/profile/${userId}`)
  } else {
    next()
  }
})

export default router;
