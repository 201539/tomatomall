// 通用响应类型
export interface Response<T> {
    code: number
    message: string
    data: T
}

// 用户相关类型
export interface Account {
    id: number
    username: string
    password: string
    email: string
    phone: string
    address: string
}

// 商品相关类型
export interface Product {
    id: number
    name: string
    description: string
    price: number
    stock: number
    image: string
    category: string
}

// 购物车相关类型
export interface CartItem {
    id: number
    productId: number
    quantity: number
    product: Product
}

export interface Cart {
    id: number
    items: CartItem[]
    totalPrice: number
}

// 商品列表类型
export interface ProductList {
    total: number
    items: Product[]
}