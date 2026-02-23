import { axios } from '../utils/request';
import { USEDBOOK_MODULE } from './_prefix';
interface UsedBook {
    id: number;
    sellerId: number;
    bookId: number;
    title: string;
    price: number;
    condition: string;
    description: string;
    status: string;
    createTime: string;
}

interface UsedBookForm {
    sellerId: number;
    bookId: number;
    title: string;
    price: number;
    condition: string;
    description: string;
    status: string;
}

/**
 * 搜索二手书
 * @param params 搜索参数
 */
export const searchUsedBooks = (params: {
    keyword?: string;
    condition?: string;
    minPrice?: number;
    maxPrice?: number;
}) => {
    return axios.get(`${USEDBOOK_MODULE}/used-books/search`, { params })
        .then(res => res.data);
}

/**
 * 获取用户发布的二手书
 * @param sellerId 卖家ID
 */
export const getUsedBooksBySeller = (sellerId: number) => {
    return axios.get(`${USEDBOOK_MODULE}/used-books/seller/${sellerId}`)
        .then(res => res.data);
}

/**
 * 更新二手书状态
 * @param id 二手书ID
 * @param status 新状态
 */
export const updateUsedBookStatus = (id: number, status: string) => {
    return axios.patch(`${USEDBOOK_MODULE}/used-books/${id}/status`, { status })
        .then(res => res.data);
}
