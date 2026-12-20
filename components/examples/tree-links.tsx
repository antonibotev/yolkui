import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"

/** A tree of links, as in a docs sidebar: mode="none", each row an anchor, and `current` on the page the reader is on. Enter follows the focused link. */
export default function TreeLinks() {
  return (
    <Tree aria-label="Documentation" mode="none" defaultExpanded={["components"]} className="max-w-xs">
      <TreeItem value="introduction">
        <TreeItemLabel render={<a href="#introduction" />}>
          <span>Introduction</span>
        </TreeItemLabel>
      </TreeItem>
      <TreeItem value="components">
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>Components</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="button">
            <TreeItemLabel render={<a href="#button" />}>
              <span>Button</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="dialog" current>
            <TreeItemLabel render={<a href="#dialog" />}>
              <span>Dialog</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="tree">
            <TreeItemLabel render={<a href="#tree" />}>
              <span>Tree</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
    </Tree>
  )
}
