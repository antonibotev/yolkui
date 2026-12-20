import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@/components/ui/tree"

/** Right to left: the chevron points left, levels step in from the right, ArrowLeft opens a branch and ArrowRight closes it. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function TreeRtl() {
  return (
    // "Files"
    <Tree dir="rtl" lang="ar" aria-label="الملفات" defaultExpanded={["documents"]} className="max-w-xs">
      <TreeItem value="documents">
        <TreeItemLabel>
          <TreeItemIndicator />
          {/* "Documents" */}
          <span>المستندات</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="reports">
            <TreeItemLabel>
              {/* "Reports" */}
              <span>التقارير</span>
            </TreeItemLabel>
          </TreeItem>
          <TreeItem value="invoices">
            <TreeItemLabel>
              {/* "Invoices" */}
              <span>الفواتير</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="pictures">
        <TreeItemLabel>
          <TreeItemIndicator />
          {/* "Pictures" */}
          <span>الصور</span>
        </TreeItemLabel>
        <TreeGroup>
          <TreeItem value="travel">
            <TreeItemLabel>
              {/* "Travel" */}
              <span>السفر</span>
            </TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
    </Tree>
  )
}
