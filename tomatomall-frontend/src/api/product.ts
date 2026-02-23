import { axios } from '../utils/request';
import {PRODUCT_MODULE, STORE_MODULE} from './_prefix';

interface Product {
    id: number;
    name: string;
    price: number;
    rate: number;
    stock: number;
    storeId: number;
    description: string;
    detail: string;
    cover: string;
}

interface ProductForm {
    id: number;
    product_id: number;
    name: string;
    frozen: number;
    price: number;
    stock: number;
}

// 创建商品
export const createProduct = (storeId: number, productForm: ProductForm) => {
    return axios.post(`${STORE_MODULE}/${storeId}/products`, productForm)
        .then(res => {
            return res.data;
        });
}

export const deleteProductById = (id: number): Promise<void> => {
    return axios.delete(`/products/${id}`);
};

// 获取商店下的所有商品
export const getProductsByStoreId = (storeId: number) => {
    return axios.get(`${STORE_MODULE}/${storeId}/products`)
        .then(res => {
            return res.data;
        });
}

export const getProductById = async (id: number) => {
    return axios.get(`/products/${id}`)
}

export const getStoreInfo = async (id: number) => {
    return axios.get(`/stores/${id}`)
}

export const productInfoUpdate = (updateInfo: Product) => {
    return axios.post(`${PRODUCT_MODULE}`, updateInfo, {headers: {'Content-Type': 'application/json'}})
        .then(res => {
            return res
        })
}
