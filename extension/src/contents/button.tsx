import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toaster"
import { toast } from "@/components/ui/use-toast"
import { useSaveThread } from "@/hooks/mutations/useSaveThread"
import { useGoogleAuth } from "@/hooks/useGoogleAuth"
import { useSaveFolder } from "@/hooks/useSaveFolder"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import driveIcon from "data-base64:assets/drive-icon.png"
import cssText from "data-text:@/style.css"
import { Loader2, Save, Settings } from "lucide-react"
import { useEffect, useState } from "react"

import { sendToBackground } from "@plasmohq/messaging"

export const getInlineAnchor = async () => {
  const el = document.querySelector(".iH.bzn > .G-tF > *")
  return el
}
export const getStyle = () => {
  const style = document.createElement("style")
  let _cssText = cssText.replace(/:root/g, ":host").replace(/html/g, ":host")
  style.textContent = _cssText
  return style
}

const getCurrentThreadId = () => {
  const el = document.querySelector(
    "[data-thread-perm-id]"
  ) as HTMLAnchorElement

  return el?.dataset.threadPermId as string
}

function SaveButtonPopup() {
  const { saveFolder } = useSaveFolder()
  const saveThread = useSaveThread()

  const navigateToOptionsPage = async () => {
    await sendToBackground({
      body: {
        type: "openOptionsPage"
      },
      name: "openOptionsPage" as never
    })
  }
  const saveToGoogleDrive = async () => {
    const threadId = getCurrentThreadId()
    if (!threadId) return
    saveThread.mutate(
      {
        threadId,
        folderId: saveFolder.id
      },
      {
        onSuccess: () => {
          toast({
            title: "Success",
            description: "Email saved to google drive!"
          })
        },
        onError: (error: any) => {
          if (error.response && error.response.status === 401) {
            toast({
              title: "Error",
              description: "Please login to continue!",
              variant: "destructive"
            })
            navigateToOptionsPage()
          } else toast({ title: "Error", description: error.message })
        }
      }
    )
  }

  return (
    <>
      <div className="flex flex-row  rounded-sm">
        <Toaster />
        <Button
          onClick={saveToGoogleDrive}
          size="sm"
          variant="outline"
          className="rounded-r-none">
          {saveThread.isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <img src={driveIcon} className="h-6 w-6" />
          )}
          Save
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="rounded-l-none border-l-0"
          onClick={navigateToOptionsPage}>
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </>
  )
}

const queryClient = new QueryClient()

export default function OptionsPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <SaveButtonPopup />
    </QueryClientProvider>
  )
}
