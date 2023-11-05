import { GDriveFolder } from "@/common/GDriveFolder"

import { useStorage } from "@plasmohq/storage/hook"

const DEFAULT_SAVE_FOLDER_KEY = "defaultSaveFolderId"
const DEFAULT_SAVE_FOLDER_ID = "root"
const DEFAULT_SAVE_FOLDER_NAME = "My Drive"
export const useSaveFolder = () => {
  const [saveFolder, setSaveFolder] = useStorage<GDriveFolder>(
    DEFAULT_SAVE_FOLDER_KEY,
    new GDriveFolder({
      id: DEFAULT_SAVE_FOLDER_ID,
      name: DEFAULT_SAVE_FOLDER_NAME,
      parentIds: []
    })
  )

  return {
    saveFolder,
    setSaveFolder
  }
}
