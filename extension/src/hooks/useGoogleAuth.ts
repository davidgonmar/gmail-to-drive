import { config } from "@/config"
import { http } from "@/services/axios"
import { useEffect, useState } from "react"

import { useStorage } from "@plasmohq/storage/hook"

const AUTH_TOKEN_KEY = "authToken"

const BASE_AUTH_URL = "https://accounts.google.com/o/oauth2/auth"

const PERSONAL_INFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"

const AUTH_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/drive",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/userinfo.email"
]

const getAuthOptions = () => {
  const identityRedirectUri = chrome.identity.getRedirectURL()

  const authParams = new URLSearchParams({
    client_id: config.oAuthClientId,
    redirect_uri: identityRedirectUri,
    response_type: "token",
    scope: AUTH_SCOPES.join(" ")
  })

  const authUrl = new URL(BASE_AUTH_URL)
  authUrl.search = authParams.toString()

  return {
    url: authUrl.toString(),
    interactive: true
  }
}

interface PersonalInfo {
  id: string
  email: string
  verified_email: boolean
  name: string
  given_name: string
  family_name: string
  picture: string
  locale: string
}
export const useGoogleAuth = () => {
  const [token, setToken] = useStorage<string | null>(AUTH_TOKEN_KEY, null)
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null)

  const startAuthFlow = async () => {
    const hasIdentity = !!chrome.identity
    if (!hasIdentity) {
      throw new Error("Chrome identity is not available")
    }
    chrome.identity.launchWebAuthFlow(getAuthOptions(), async (res) => {
      const token = res?.split("=")[1].split("&")[0]
      setToken(token ?? null)
    })
  }

  useEffect(() => {
    if (token) {
      http.defaults.headers.common["Authorization"] = `Bearer ${token}`
      const fetchProfileInfo = async () => {
        try {
          const response = await http.get(PERSONAL_INFO_URL)
          setPersonalInfo(response.data)
        } catch (error) {
          setToken(null)
          setPersonalInfo(null)
        }
      }
      fetchProfileInfo()
    } else {
      setPersonalInfo(null)
    }
  }, [token])

  const logout = () => {
    setToken(null)
    setPersonalInfo(null)
  }

  return {
    googleAuthToken: token,
    startAuthFlow,
    personalInfo,
    isAuthenticated: !!token && !!personalInfo,
    logout
  }
}
