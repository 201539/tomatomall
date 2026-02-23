import { axios } from '../utils/request';
import { TRADEORDER_MODULE } from './_prefix';
interface TradeOrder {
    id: number;
    buyerId: number;
    sellerId: number;
    usedBookId: number;
    orderPrice: number;
    orderDate: string;
    status: string;
}

interface OrderForm {
    buyerId: number;
    sellerId: number;
    usedBookId: number;
    orderPrice: number;
}

/**
 * 获取买家订单
 * @param buyerId 买家ID
 */
export const getOrdersByBuyer = (buyerId: number) => {
    return axios.get(`${TRADEORDER_MODULE}/all/${buyerId}`)
        .then(res => res.data);
}

/**
 * 创建订单
 * @param order 订单表单数据
 */
export const createOrder = (order: OrderForm) => {
    return axios.post(`${TRADEORDER_MODULE}`, order,
        { headers: { 'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        } 
    }
    )
        .then(res => res.data);
}

/**
 * 取消订单
 * @param id 订单ID
 */
export const cancelOrder = (id: number) => {
    return axios.delete(`${TRADEORDER_MODULE}/orders/${id}/cancel`)
        .then(res => res.data);
}