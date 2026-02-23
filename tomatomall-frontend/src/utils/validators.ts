export const validateMobile = (rule: any, value: string, callback: Function) => {
    const reg = /^1(3[0-9]|4[579]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[189])\d{8}$/
    if (!value) return callback(new Error('手机号不能为空'))
    if (!reg.test(value)) return callback(new Error('手机号格式不正确'))
    callback()
}
