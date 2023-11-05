export class GDriveFolder {
  public id: string
  public name: string
  public subFolders: GDriveFolder[]
  private parentIds: string[]

  constructor(options: {
    id: string
    name: string
    parentIds: string[]
    subFolders?: GDriveFolder[]
  }) {
    this.id = options.id
    this.name = options.name
    this.parentIds = options.parentIds
    this.subFolders = options.subFolders || []
  }

  get isRoot() {
    return this.id === "root"
  }

  get parentId() {
    return this.parentIds[0]
  }

  get hasSubFolders() {
    return this.subFolders.length > 0
  }
}
