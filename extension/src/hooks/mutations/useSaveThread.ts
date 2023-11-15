import { http } from "@/lib/http"
import { useMutation } from "@tanstack/react-query"

export const useSaveThreads = () => {
  return useMutation(
    async (params: { folderId: string; threadIds: string[] }) => {
      await http.post(`/save-threads`, params)
    }
  )
}
