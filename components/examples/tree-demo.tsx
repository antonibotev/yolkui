import { File, Folder } from "lucide-react"

import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"

/** A project's files. Press a folder to open it, or focus the tree and use the arrow keys: right opens a folder, left closes it. */
export default function TreeDemo() {
  return (
    <Tree aria-label="Project files" defaultExpanded={["app"]} defaultValue="page" className="max-w-xs">
      <TreeItem value="app">
        <TreeItemLabel>
          <TreeItemIndicator />
          <Folder />
          <span>app</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="layout">
            <TreeItemLabel>
              <File />
              <span>layout.tsx</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="page">
            <TreeItemLabel>
              <File />
              <span>page.tsx</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="components">
        <TreeItemLabel>
          <TreeItemIndicator />
          <Folder />
          <span>components</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="ui">
            <TreeItemLabel>
              <TreeItemIndicator />
              <Folder />
              <span>ui</span>
            </TreeItemLabel>
            <TreeGroup>
              <TreeItem value="button">
                <TreeItemLabel>
                  <File />
                  <span>button.tsx</span>
                </TreeItemLabel>
              </TreeItem>
              <TreeItem value="dialog">
                <TreeItemLabel>
                  <File />
                  <span>dialog.tsx</span>
                </TreeItemLabel>
              </TreeItem>
            </TreeGroup>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="readme">
        <TreeItemLabel>
          <File />
          <span>README.md</span>
        </TreeItemLabel>
      </TreeItem>
    </Tree>
  )
}
