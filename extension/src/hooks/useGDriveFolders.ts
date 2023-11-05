import { GDriveFolder } from "@/common/GDriveFolder"
import { useGoogleAuth } from "@/hooks/useGoogleAuth"
import { http } from "@/services/axios"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { z } from "zod"

const folderResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  mimeType: z.string(),
  parents: z.array(z.string()).optional().default([])
})

const childrenResponseSchema = z.object({
  files: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      mimeType: z.string()
    })
  )
})
/**
 * Fetches folders from Google Drive given a folder ID
 * @param folderId The ID of the folder to fetch
 * @returns A list of folders
 * @throws An error if the request fails
 */
const fetchGoogleDriveFolder = async (folderId: string) => {
  const randomInt = Math.floor(Math.random() * 1000000)
  const driveApiEndpoint = "https://www.googleapis.com/drive/v3/files"

  const params = {
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType, parents)"
  }

  const folderData = await http
    .get(`${driveApiEndpoint}/${folderId}`, {
      params: {
        fields: "id, name, mimeType, parents"
      }
    })
    .then((res) => folderResponseSchema.parse(res.data))

  const childrenData = await http
    .get(driveApiEndpoint, {
      params: {
        q: `'${folderId}' in parents and trashed = false`,
        fields: "files(id, name, mimeType)"
      }
    })
    .then((res) => childrenResponseSchema.parse(res.data))

  return new GDriveFolder({
    name: folderData.name,
    id: folderData.id,
    parentIds: folderData.parents,
    subFolders: childrenData.files
      .filter((file) => file.mimeType === "application/vnd.google-apps.folder")
      .map(
        (folder) =>
          new GDriveFolder({
            name: folder.name,
            id: folder.id,
            parentIds: [folderId]
          })
      )
  })
}

export const useGDriveFolders = (initialFolderId: string) => {
  const [currentFolderId, setCurrentFolderId] = useState(initialFolderId)
  const { isAuthenticated } = useGoogleAuth()
  const {
    data: folderData,
    isLoading: isFolderLoading,
    isError: isFolderError
  } = useQuery(
    ["googleDriveFolders", currentFolderId, isAuthenticated],
    async () => await fetchGoogleDriveFolder(currentFolderId),
    {
      enabled: !!isAuthenticated
    }
  )

  return {
    currentFolder: folderData,
    isFolderLoading,
    isFolderError,
    setCurrentFolderId
  }
}
