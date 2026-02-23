import request from './_request'
import { Response, Cart, CartItem } from './_type'
import { CART_MODULE } from './_prefix'

export const getCart = () => {
    return request.get<Response<Cart>>(CART_MODULE)
}

export const addToCart = (productId: number, quantity: number) => {
    return request.post<Response<null>>(`${CART_MODULE}/item`, { productId, quantity })
}

export const updateCartItem = (itemId: number, quantity: number) => {
    return request.put<Response<null>>(`${CART_MODULE}/item/${itemId}`, { quantity })
}

export const removeCartItem = (itemId: number) => {
    return request.delete<Response<null>>(`${CART_MODULE}/item/${itemId}`)
}

export const clearCart = () => {
    return request.delete<Response<null>>(CART_MODULE)
}