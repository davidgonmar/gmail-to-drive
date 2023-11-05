import { config } from "@/config"
import axios from "axios"

export const http = axios.create({
  baseURL: config.apiUrl,
  withCredentials: true
})
