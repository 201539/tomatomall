// router/index.ts
import { createRouter, createWebHashHistory } from "vue-router"

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        {
            path: '/',
            redirect: '/login',
        },
        {
            path: '/login',
            component: () => import('../views/user/Login.vue'),
            meta: { title: '用户登录' }
        },
        {
            path: '/register',
            component: () => import('../views/user/Register.vue'),
            meta: { title: '用户注册' }
        },
        {
            path: '/home',
            component: () => import('../views/Home.vue'),
            children: [
                {
                    path: '/dashboard',
                    name: 'Dashboard',
                    component: () => import('../views/user/Dashboard.vue'),
                    meta: { title: '个人信息' }
                },
                {
                    path: '/all-stores',
                    name: 'AllStore',
                    component: () => import('../views/store/AllStore.vue'),
                    meta: { title: '商店列表' }
                },
                {
                    path: '/stores/create',
                    name: 'StoreCreate',
                    component: () => import('../views/store/CreateStore.vue'),
                    meta: {
                        title: '新建商店',
                        permission: ['MANAGER']
                    }
                },
                {
                    path: '/stores/:storeId',
                    name: 'StoreDetail',
                    component: () => import('../views/store/StoreDetail.vue'),
                    props: true,
                    meta: { title: '商店详情' },
                },
                {
                    path: '/stores/:storeId/products/create',
                    name: 'ProductCreate',
                    component: () => import('../views/product/CreateProduct.vue'),
                    meta: {
                        title: '创建商品',
                        permission: ['STAFF']
                    }
                },
                {
                    path: '/product/:productId',
                    name: 'ProductDetail',
                    component: () => import('../views/product/ProductDetail.vue'),
                    props: true,
                    meta: { title: '商品详情' }
                },
                {
                    path: '/product/:productId/update',
                    name: 'UpdateProductInfo',
                    component: () => import('../views/product/UpdateProductInfo.vue'),
                    props: true,
                    meta: { title: '修改商品详情' }
                },
                {
                    path: '/advertisement',
                    name: 'Advertisement',
                    component: () => import('../views/advertisement/Advertisement.vue'),
                    props: true,
                    meta: { title: '广告界面' }
                }
            ]
        },
        {
            path: '/404',
            component: () => import('../views/NotFound.vue'),
            meta: { title: '404' }
        },
        {
            path: '/:catchAll(.*)',
            redirect: '/404'
        }
    ]
})

router.beforeEach((to, _, next) => {
    const token: string | null = sessionStorage.getItem('token');
    const role: string | null = sessionStorage.getItem('role')

    document.title = `${to.meta.title} | 番茄商城` || '番茄商城'

    if (token) {
        if (to.meta.permission) {
            to.meta.permission.includes(role) ? next() : next('/404')
        } else {
            next()
        }
    } else {
        ['/login', '/register'].includes(to.path) ? next() : next('/login')
    }
})

export { router }
