import googleIcon from "data-base64:assets/google-icon.png"

import "@/style.css"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useDeveloperEmail } from "@/hooks/useDeveloperEmail"
import { useGDriveFolders } from "@/hooks/useGDriveFolders"
import { useGoogleAuth } from "@/hooks/useGoogleAuth"
import { useMe } from "@/hooks/useMe"
import { useSaveFolder } from "@/hooks/useSaveFolder"
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ArrowLeft, Folder, Loader, RotateCcw } from "lucide-react"
import { useState } from "react"

const queryClient = new QueryClient()

export default function OptionsPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <Opts />
    </QueryClientProvider>
  )
}

function Opts() {
  const { personalInfo, isAuthenticated, logout, startAuthFlow } =
    useGoogleAuth()
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const { saveFolder, setSaveFolder } = useSaveFolder()
  const { currentFolder, setCurrentFolderId, isFolderError, isFolderLoading } =
    useGDriveFolders("root")
  const { meData } = useMe()
  const { developerEmail } = useDeveloperEmail()

  return (
    <div className="min-h-screen flex flex-col bg-background items-center">
      <div className="sticky top-0 z-40 w-full bg-accent border-b mb-5 flex flex-col items-center">
        <div className="max-w-4xl w-full flex h-14 items-center justify-between px-10">
          <h1 className="text-2xl text-accent-foreground font-bold ">
            Gmail to Drive - Options
          </h1>
          {isAuthenticated && (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Avatar className="h-10 w-10 rounded-full overflow-hidden cursor-pointer">
                    <AvatarImage src={personalInfo?.picture} />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                </PopoverTrigger>
                <PopoverContent className="w-60">
                  <div className="flex flex-col">
                    <span className="text-base">Logged in as</span>
                    <span className="text-base font-bold mb-4">
                      {personalInfo?.name}
                    </span>
                    <Button variant="outline" onClick={logout}>
                      Log out
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </>
          )}
        </div>
      </div>
      <div className="max-w-4xl w-full px-10">
        {!isAuthenticated && (
          <>
            <h2 className="text-lg text-accent-foreground font-bold mb-5">
              Log in with your Google account to enable the extension. We will
              need access to your Gmail and Google Drive services. We will not
              store any emails or files on our servers. We will only store an
              identifier to store your settings
            </h2>
            <Button variant="outline" type="button" onClick={startAuthFlow}>
              <img
                src={googleIcon}
                alt="Google logo"
                className="h-5 w-5 mr-2"
              />
              Log in with Google
            </Button>
          </>
        )}
        {isAuthenticated && (
          <div className="flex flex-col gap-4">
            <h2 className="text-lg text-accent-foreground font-bold mb-5">
              Your Google account is linked to the extension. You can now save
              emails to your Google Drive.
            </h2>
            <div className="flex flex-col">
              <Label htmlFor="email" className="mb-2">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                value={personalInfo?.email}
                disabled
              />
            </div>
            <Popover
              open={isPopoverOpen}
              onOpenChange={(open) => setIsPopoverOpen(open)}>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  Your emails will be saved to
                  <span className="font-bold  ms-2">{saveFolder.name}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[480px] border z-[10000] bg-white shadow-lg rounded-lg p-4">
                <div className="flex flex-row justify-between items-center mb-4">
                  <Button
                    disabled={!currentFolder?.parentId}
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (!currentFolder?.parentId) return
                      setCurrentFolderId(currentFolder?.parentId)
                    }}>
                    <ArrowLeft height="16" width="16" />
                    Go back
                  </Button>
                  <div className="flex flex-row items-center gap-2">
                    <span className="text-base font-bold">
                      {currentFolder?.name}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (!currentFolder) return
                        setSaveFolder(currentFolder)
                      }}>
                      Select
                    </Button>
                  </div>
                </div>
                <Separator />
                <ScrollArea className="h-80">
                  {isFolderError && (
                    <div className="bg-red-200 text-red-800 py-3 px-5 rounded-md text-base font-semibold">
                      Error fetching folders
                      <Button
                        className="ml-4"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          queryClient.invalidateQueries(["googleDriveFolders"])
                        }}>
                        <RotateCcw height="14" width="14" className="mr-1" />
                        Retry
                      </Button>
                    </div>
                  )}
                  {isFolderLoading && (
                    <div className="h-full w-full flex justify-center items-center">
                      <Loader className="animate-spin" />
                    </div>
                  )}

                  {!isFolderLoading && !currentFolder?.hasSubFolders && (
                    <div className="text-center text-gray-400">
                      No folders found
                    </div>
                  )}
                  {currentFolder?.subFolders.map((folder) => (
                    <div
                      key={folder.id}
                      className={
                        "p-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2 rounded" +
                        " " +
                        (folder.id === saveFolder.id ? "bg-blue-100" : "")
                      }
                      onClick={() => {
                        setCurrentFolderId(folder.id)
                      }}>
                      <Folder />
                      {folder.name}
                    </div>
                  ))}
                </ScrollArea>
              </PopoverContent>
            </Popover>
            <Separator className="my-5" />
            <Card>
              <CardHeader>
                <CardTitle>Your saves</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2 text-base">
                  You have saved {meData?.lifetimeThreadsSaved} threads in
                  total.
                </div>
                <div className="mb-2 text-base">
                  You have <b>{meData?.threadSavesLeft} thread saves </b> left.
                </div>
              </CardContent>
              <CardFooter className="flex flex-col content-start">
                <div className="text-base mb-2">
                  The number is getting low?&nbsp;
                  <b>
                    Contact us at{" "}
                    <a
                      href={`mailto:${developerEmail}?subject=Thread saves`}
                      className="text-blue-500 hover:underline ">
                      {developerEmail}
                    </a>
                    , and we will work something out
                  </b>
                </div>
                <Button
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={() => {
                    chrome.tabs.create({
                      url: "mailto:" + developerEmail
                    })
                  }}>
                  Contact us
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
