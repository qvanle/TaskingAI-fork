import { request } from '../utils/index'

const  fetchIcon = async (providerId) => {
    return await request.get(`/images/providers/icons/${providerId}.svg`)
}
const getViewCode = async (module: string) => {
    return await request.get(`api/v1/ui/template_codes/get_code?module=${module}`)
}
export { fetchIcon, getViewCode }
