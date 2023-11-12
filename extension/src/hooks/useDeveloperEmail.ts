import { http } from "@/lib/http"
import { useQuery } from "@tanstack/react-query"

type DeveloperEmailResponse = {
  developerEmail: string
}
export const useDeveloperEmail = () => {
  const { data, isLoading, isError } = useQuery<string>(
    ["developerEmail"],
    async () =>
      (await http.get<DeveloperEmailResponse>("/developer-email")).data
        .developerEmail,
    { enabled: true }
  )

  return {
    developerEmail: data,
    isDeveloperEmailLoading: isLoading,
    isDeveloperEmailError: isError
  }
}
