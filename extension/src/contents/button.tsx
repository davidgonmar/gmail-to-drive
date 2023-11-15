import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toaster"
import { toast } from "@/components/ui/use-toast"
import { useGoogleAuth, useSaveFolder, useSaveThreads } from "@/hooks"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import driveIcon from "data-base64:assets/drive-icon.png"
import cssText from "data-text:@/style.css"
import { Loader2, Settings } from "lucide-react"

import { sendToBackground } from "@plasmohq/messaging"

// ------------- PLASMO METHODS ----------------
export const getInlineAnchor = async () => {
  const el = document.querySelector(".iH.bzn")
  return el
}
export const getStyle = () => {
  const style = document.createElement("style")
  let _cssText = cssText.replace(/:root/g, ":host").replace(/html/g, ":host")
  style.textContent = _cssText
  return style
}
// ---------------------------------------------

const getCurrentThreadId = () => {
  const el = document.querySelector(
    "[data-thread-perm-id]"
  ) as HTMLAnchorElement

  return el?.dataset.threadPermId as string
}

const navigateToOptionsPage = async () => {
  await sendToBackground({
    body: {
      type: "openOptionsPage"
    },
    name: "openOptionsPage" as never
  })
}

function SaveButtonPopup() {
  const { saveFolder } = useSaveFolder()
  const saveThread = useSaveThreads()
  const _ = useGoogleAuth()

  const saveToGoogleDrive = async () => {
    const threadId = getCurrentThreadId()
    if (!threadId) return
    saveThread.mutate(
      {
        threadIds: [threadId],
        folderId: saveFolder.id
      },
      {
        onSuccess: () => {
          toast({
            title: "Success",
            description: "Email saved to google drive!"
          })
        },
        onError: async (error: any) => {
          if (error.response && error.response.status === 401) {
            toast({
              title: "Error",
              description: "Please login to continue!",
              variant: "destructive"
            })
            await navigateToOptionsPage()
          } else toast({ title: "Error", description: error.message })
        }
      }
    )
  }

  return (
    <>
      <div className="flex flex-row rounded-sm">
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
