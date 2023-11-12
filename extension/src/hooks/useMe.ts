import { http } from "@/lib/http"
import { useQuery } from "@tanstack/react-query"

import { useGoogleAuth } from "./useGoogleAuth"

const URL = "/users/me"
type User = {
  id: string
  email: string
  threadSavesLeft: number
  lifetimeThreadsSaved: number
}
export const useMe = () => {
  const { isAuthenticated } = useGoogleAuth()
  const { data, isLoading, isError } = useQuery<User>(
    ["me"],
    async () => (await http.get<User>(URL)).data,
    { enabled: !!isAuthenticated }
  )

  return {
    meData: data,
    isMeLoading: isLoading,
    isMeError: isError
  }
}
