import axios, { AxiosInstance } from "axios";
import { Response, RequestDataLogin } from "../types/Http";
import config from '../config';

const instance: AxiosInstance = axios.create({
    baseURL: `${config.API_PREFIX}/`,
    timeout: 10000,
});

instance.interceptors.response.use(
    (response) => {
        if (response.status === 200) {
            return response.data;
        }
        return Promise.reject(response.data);
    },
    (error) => {
        return Promise.reject(error);
    },
);

// Login
const OAuthLogin = (data: RequestDataLogin): Promise<Response> => {
    return instance.request({
        method: "post",
        url: `/open/login`,
        data: data,
    });
};
const OAuthCaptcha = (): Promise<Response> => {
    return instance.request({
        method: "get",
        url: "/open/captcha",
    });
};
// Login

export { OAuthLogin, OAuthCaptcha };
