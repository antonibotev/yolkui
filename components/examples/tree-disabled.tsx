import { Badge } from "@/components/ui/badge"
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"

/** A disabled item cannot be selected or opened. The arrow keys still stop on it, so a screen reader finds it, and the badge says why. */
export default function TreeDisabled() {
  return (
    <Tree aria-label="Plans" defaultExpanded={["team"]} className="max-w-xs">
      <TreeItem value="personal">
        <TreeItemLabel>
          <span>Personal</span>
        </TreeItemLabel>
      </TreeItem>
      <TreeItem value="team">
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>Team</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="members">
            <TreeItemLabel>
              <span>Members</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="audit" disabled>
            <TreeItemLabel>
              <span>Audit log</span>
              <Badge variant="outline" className="ms-auto">
                Enterprise
              </Badge>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="enterprise" disabled>
        <TreeItemLabel>
          <TreeItemIndicator />
          <span>Enterprise</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="sso">
            <TreeItemLabel>
              <span>Single sign-on</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
    </Tree>
  )
}
