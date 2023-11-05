import { http } from "@/services/axios"
import { useMutation } from "@tanstack/react-query"

export const useSaveThread = () => {
  return useMutation(async (params: { folderId: string; threadId: string }) => {
    await http.post(`http://localhost:3000/save-thread`, params)
  })
}
