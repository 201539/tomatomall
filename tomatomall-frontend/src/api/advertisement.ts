import {axios} from '../utils/request'
import {API_MODULE} from './_prefix'


export interface Advertisement {
    id: number
    title: string
    imageUrl: string
    linkUrl: string
    sortOrder: number
    isActive: boolean
    startTime: string
    endTime: string
}

// 获取所有广告
export const getAdvertisements = () => {
    return axios.get(ADVERTISEMENT_MODULE)
        .then(res => {
            return res
        })
}

// 创建广告
export const createAdvertisement = (advertisement: Advertisement) => {
    return axios.post(ADVERTISEMENT_MODULE, advertisement)
        .then(res => {
            return res
        })
}

// 更新广告
export const updateAdvertisement = (id: number, advertisement: Advertisement) => {
    return axios.put(`${ADVERTISEMENT_MODULE}/${id}`, advertisement)
        .then(res => {
            return res
        })
}

// 删除广告
export const deleteAdvertisement = (id: number) => {
    return axios.delete(`${ADVERTISEMENT_MODULE}/${id}`)
        .then(res => {
            return res
        })
}