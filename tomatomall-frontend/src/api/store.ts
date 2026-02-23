import { axios } from '../utils/request';
import { STORE_MODULE } from './_prefix';

interface Store {
    id: number;
    name: string;
    description?: string;
    logoUrl: string;
    createdAt?: string;
}

interface StoreForm {
    name: string;
    description?: string;
    logoUrl: string;
}

// 创建商店
export const createStore = (storeForm: StoreForm) => {
    return axios.post(`${STORE_MODULE}`, storeForm)
        .then(res => {
            return res.data;
        });
}

// 获取所有商店
export const getAllStores = () => {
    return axios.get(`${STORE_MODULE}`)
        .then(res => {
            return res.data;
        });
}

// 获取单个商店详情
export const getStoreById = (storeId: number) => {
    return axios.get(`${STORE_MODULE}/${storeId}`)
        .then(res => {
            return res.data;
        });
}
