import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"

/** The smallest tree: labels only, a chevron on each branch. */
export default function TreeBasic() {
  return (
    <Tree aria-label="Animals" className="max-w-xs">
      <TreeItem value="mammals">
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>Mammals</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="dog">
            <TreeItemLabel>
              <span>Dog</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="whale">
            <TreeItemLabel>
              <span>Whale</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="birds">
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>Birds</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="eagle">
            <TreeItemLabel>
              <span>Eagle</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="penguin">
            <TreeItemLabel>
              <span>Penguin</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
    </Tree>
  )
}
