import { createProvider } from "puro"
import { useContext, useEffect, useState } from "react"

import { useStorage } from "@plasmohq/storage/hook"

const useUserInfoProvider = () => {
  const [userToken, setUsetToken] = useStorage("auth_token", "")

  return { userToken, setUsetToken }
}

const { BaseContext, Provider } = createProvider(useUserInfoProvider)

export const useUserInfo = () => useContext(BaseContext)
export const UserInfoProvider = Provider
